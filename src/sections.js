import { createNoopController, toElementArray } from "./dom.js";
import { observeViewport } from "./viewport.js";

const DEFAULT_LINK_SELECTOR = 'a[href^="#"]';

const getHashId = (href) => {
  if (!href || !href.startsWith("#") || href === "#") {
    return null;
  }

  try {
    return decodeURIComponent(href.slice(1));
  } catch {
    return href.slice(1);
  }
};

const createLinkMap = (links) => {
  const byId = new Map();

  links.forEach((link) => {
    const id = getHashId(link.getAttribute("href"));

    if (!id) {
      return;
    }

    if (!byId.has(id)) {
      byId.set(id, []);
    }

    byId.get(id).push(link);
  });

  return byId;
};

export const observeSections = (targets = "section[id]", options = {}) => {
  const {
    activeClass = "active",
    context,
    links,
    linkSelector = DEFAULT_LINK_SELECTOR,
    root = null,
    rootMargin = "-35% 0px -55% 0px",
    threshold = 0,
    onActive
  } = options;

  const rootContext = context || (typeof document !== "undefined" ? document : null);
  const sections = toElementArray(targets, rootContext).filter((section) => section.id);
  const linkElements = links
    ? toElementArray(links, rootContext)
    : toElementArray(linkSelector, rootContext);
  const linksById = createLinkMap(linkElements);

  if (!sections.length) {
    return createNoopController(sections);
  }

  const clearActive = () => {
    linkElements.forEach((link) => link.classList.remove(activeClass));
  };

  const setActive = (id, entry = null) => {
    clearActive();

    const activeLinks = linksById.get(id) || [];
    activeLinks.forEach((link) => link.classList.add(activeClass));
    onActive?.(id, activeLinks, entry);
  };

  const controller = observeViewport(sections, {
    context: rootContext,
    root,
    rootMargin,
    threshold,
    onEnter: (section, entry) => setActive(section.id, entry)
  });

  controller.setActive = setActive;
  controller.clearActive = clearActive;

  return controller;
};
