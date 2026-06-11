import {
  createNoopController,
  isElement,
  supportsIntersectionObserver,
  toElementArray
} from "./dom.js";
import { observeViewport } from "./viewport.js";

const DEFAULT_SELECTOR =
  "img[data-src], img[data-srcset], img[data-spax-src], img[data-spax-srcset], picture[data-lazy], [data-bg-src], [data-spax-bg]";

const SOURCE_ATTRIBUTES = [
  ["data-src", "src"],
  ["data-spax-src", "src"],
  ["data-srcset", "srcset"],
  ["data-spax-srcset", "srcset"],
  ["data-sizes", "sizes"],
  ["data-spax-sizes", "sizes"]
];

const BACKGROUND_ATTRIBUTES = ["data-bg-src", "data-spax-bg"];

const hasAnyAttribute = (element, names) =>
  names.some((name) => element.hasAttribute(name));

const isImageElement = (element) =>
  typeof HTMLImageElement !== "undefined" && element instanceof HTMLImageElement;

const isPictureElement = (element) =>
  typeof HTMLPictureElement !== "undefined" &&
  element instanceof HTMLPictureElement;

const getPrimaryImage = (target) => {
  if (isImageElement(target)) {
    return target;
  }

  if (isPictureElement(target)) {
    return target.querySelector("img");
  }

  return null;
};

const setNativeHints = (image, options) => {
  if (!image) {
    return;
  }

  const {
    nativeLoading = "lazy",
    decoding = "async",
    fetchPriority = "low"
  } = options;

  if (nativeLoading && !image.hasAttribute("loading")) {
    image.setAttribute("loading", nativeLoading);
  }

  if (decoding && !image.hasAttribute("decoding")) {
    image.setAttribute("decoding", decoding);
  }

  if (fetchPriority && !image.hasAttribute("fetchpriority")) {
    image.setAttribute("fetchpriority", fetchPriority);
  }
};

const applySourceAttributes = (element, removeDataAttributes) => {
  SOURCE_ATTRIBUTES.forEach(([dataAttribute, attribute]) => {
    const value = element.getAttribute(dataAttribute);
    if (!value) {
      return;
    }

    element.setAttribute(attribute, value);

    if (removeDataAttributes) {
      element.removeAttribute(dataAttribute);
    }
  });
};

const applyPictureSources = (picture, removeDataAttributes) => {
  picture
    .querySelectorAll("source")
    .forEach((source) => applySourceAttributes(source, removeDataAttributes));
};

const getBackgroundUrl = (element) => {
  for (const attribute of BACKGROUND_ATTRIBUTES) {
    const value = element.getAttribute(attribute);
    if (value) {
      return { attribute, value };
    }
  }

  return null;
};

const hasDeferredSource = (target) => {
  if (!isElement(target)) {
    return false;
  }

  if (isPictureElement(target)) {
    return Boolean(
      target.querySelector(
        "img[data-src], img[data-srcset], source[data-srcset], source[data-spax-srcset]"
      )
    );
  }

  return (
    hasAnyAttribute(target, SOURCE_ATTRIBUTES.map(([dataAttribute]) => dataAttribute)) ||
    hasAnyAttribute(target, BACKGROUND_ATTRIBUTES)
  );
};

const markImageState = (target, image, options) => {
  const {
    loadingClass = "spax-loading",
    loadedClass = "spax-loaded",
    errorClass = "spax-error",
    decode = true,
    onLoad,
    onError
  } = options;

  let settled = false;

  const done = () => {
    if (settled) {
      return;
    }
    settled = true;
    target.classList.remove(loadingClass);
    target.classList.add(loadedClass);
    onLoad?.(target, image);
  };

  const fail = (error) => {
    if (settled) {
      return;
    }
    settled = true;
    target.classList.remove(loadingClass);
    target.classList.add(errorClass);
    onError?.(target, error);
  };

  image.addEventListener("load", done, { once: true });
  image.addEventListener("error", fail, { once: true });

  if (image.complete && image.naturalWidth > 0) {
    done();
    return;
  }

  if (decode && typeof image.decode === "function") {
    image.decode().then(done).catch(() => {
      if (image.complete && image.naturalWidth > 0) {
        done();
      }
    });
  }
};

const loadBackgroundImage = (target, background, options) => {
  const {
    loadingClass = "spax-loading",
    loadedClass = "spax-loaded",
    errorClass = "spax-error",
    preloadBackground = true,
    removeDataAttributes = true,
    onLoad,
    onError
  } = options;

  const applyBackground = () => {
    target.style.backgroundImage = `url("${background.value}")`;

    if (removeDataAttributes) {
      target.removeAttribute(background.attribute);
    }
  };

  if (!preloadBackground || typeof Image === "undefined") {
    applyBackground();
    target.classList.remove(loadingClass);
    target.classList.add(loadedClass);
    onLoad?.(target, null);
    return target;
  }

  const image = new Image();

  image.onload = () => {
    applyBackground();
    target.classList.remove(loadingClass);
    target.classList.add(loadedClass);
    onLoad?.(target, image);
  };

  image.onerror = (error) => {
    target.classList.remove(loadingClass);
    target.classList.add(errorClass);
    onError?.(target, error);
  };

  image.src = background.value;

  return target;
};

export const loadLazyImage = (target, options = {}) => {
  if (!isElement(target)) {
    return target;
  }

  const {
    loadingClass = "spax-loading",
    removeDataAttributes = true
  } = options;

  target.classList.add(loadingClass);

  if (isPictureElement(target)) {
    applyPictureSources(target, removeDataAttributes);
  }

  const image = getPrimaryImage(target);

  if (image) {
    const picture = image.closest("picture");

    if (picture) {
      applyPictureSources(picture, removeDataAttributes);
    }

    setNativeHints(image, options);
    applySourceAttributes(image, removeDataAttributes);
    markImageState(target, image, options);
    return target;
  }

  const background = getBackgroundUrl(target);

  if (background) {
    return loadBackgroundImage(target, background, options);
  }

  target.classList.remove(loadingClass);
  return target;
};

export const lazyImages = (targets = DEFAULT_SELECTOR, options = {}) => {
  const { context, root = null, rootMargin = "200px 0px", threshold = 0.01 } =
    options;

  const elements = toElementArray(targets || DEFAULT_SELECTOR, context);

  if (!elements.length) {
    return createNoopController(elements);
  }

  elements.forEach((element) => setNativeHints(getPrimaryImage(element), options));

  const deferredElements = elements.filter(hasDeferredSource);

  if (!deferredElements.length) {
    return createNoopController(elements);
  }

  if (!supportsIntersectionObserver()) {
    deferredElements.forEach((element) => loadLazyImage(element, options));
    return createNoopController(deferredElements);
  }

  return observeViewport(deferredElements, {
    context,
    root,
    rootMargin,
    threshold,
    once: true,
    onEnter: (element, entry, controller) => {
      loadLazyImage(element, options);
      options.onEnter?.(element, entry, controller);
    }
  });
};

export { DEFAULT_SELECTOR as DEFAULT_LAZY_IMAGE_SELECTOR };
