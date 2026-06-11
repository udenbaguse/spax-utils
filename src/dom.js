export const isBrowser = () =>
  typeof window !== "undefined" && typeof document !== "undefined";

export const isElement = (value) =>
  typeof Element !== "undefined" && value instanceof Element;

export const toElementArray = (targets, context) => {
  if (!isBrowser() || !targets) {
    return [];
  }

  const root = context || document;

  if (typeof targets === "string") {
    return Array.from(root.querySelectorAll(targets));
  }

  if (isElement(targets)) {
    return [targets];
  }

  if (typeof targets[Symbol.iterator] === "function") {
    return Array.from(targets).filter(isElement);
  }

  if (typeof targets.length === "number") {
    return Array.from(targets).filter(isElement);
  }

  return [];
};

export const supportsIntersectionObserver = () =>
  isBrowser() && "IntersectionObserver" in window;

export const prefersReducedMotion = () =>
  isBrowser() &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const matchesMedia = (query) =>
  isBrowser() &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

export const createNoopController = (elements = []) => ({
  elements,
  observer: null,
  observe() {
    return this;
  },
  unobserve() {
    return this;
  },
  refresh() {
    return this;
  },
  disconnect() {}
});
