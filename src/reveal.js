import {
  createNoopController,
  matchesMedia,
  prefersReducedMotion,
  toElementArray
} from "./dom.js";
import { observeViewport } from "./viewport.js";

export const observeReveal = (targets = ".reveal", options = {}) => {
  const {
    className = "show",
    context,
    root = null,
    rootMargin = "50px 0px",
    threshold = 0.1,
    once = true,
    respectReducedMotion = true,
    disabled = false,
    disabledOnMobile = false,
    mobileQuery = "(max-width: 720px)",
    onReveal,
    onHide
  } = options;

  const elements = toElementArray(targets, context);

  if (!elements.length) {
    return createNoopController(elements);
  }

  const shouldRevealImmediately =
    disabled ||
    (respectReducedMotion && prefersReducedMotion()) ||
    (disabledOnMobile && matchesMedia(mobileQuery));

  if (shouldRevealImmediately) {
    elements.forEach((element) => {
      element.classList.add(className);
      onReveal?.(element, null, null);
    });
    return createNoopController(elements);
  }

  return observeViewport(elements, {
    context,
    root,
    rootMargin,
    threshold,
    once,
    onEnter: (element, entry, controller) => {
      element.classList.add(className);
      onReveal?.(element, entry, controller);
    },
    onExit: (element, entry, controller) => {
      if (!once) {
        element.classList.remove(className);
        onHide?.(element, entry, controller);
      }
    }
  });
};
