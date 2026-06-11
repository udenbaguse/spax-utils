import {
  createNoopController,
  supportsIntersectionObserver,
  toElementArray
} from "./dom.js";

export const observeViewport = (targets, options = {}) => {
  const {
    context,
    root = null,
    rootMargin = "0px",
    threshold = 0,
    once = false,
    disabled = false,
    onEnter,
    onExit,
    onChange
  } = options;

  let elements = toElementArray(targets, context);

  if (!elements.length) {
    return createNoopController(elements);
  }

  if (disabled || !supportsIntersectionObserver()) {
    const controller = createNoopController(elements);
    elements.forEach((element) => {
      onEnter?.(
        element,
        {
          target: element,
          isIntersecting: true,
          intersectionRatio: 1
        },
        controller
      );
    });
    return controller;
  }

  let observer;

  const controller = {
    elements,
    observer: null,
    observe(nextTargets) {
      const nextElements = toElementArray(nextTargets, context);
      nextElements.forEach((element) => {
        if (!this.elements.includes(element)) {
          this.elements.push(element);
        }
        observer.observe(element);
      });
      return this;
    },
    unobserve(target) {
      if (!target) {
        return this;
      }
      observer.unobserve(target);
      this.elements = this.elements.filter((element) => element !== target);
      return this;
    },
    refresh(nextTargets = targets) {
      observer.disconnect();
      this.elements = toElementArray(nextTargets, context);
      this.elements.forEach((element) => observer.observe(element));
      return this;
    },
    disconnect() {
      observer.disconnect();
    }
  };

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        onChange?.(entry, controller);

        if (entry.isIntersecting) {
          onEnter?.(entry.target, entry, controller);

          if (once) {
            controller.unobserve(entry.target);
          }
        } else {
          onExit?.(entry.target, entry, controller);
        }
      });
    },
    { root, rootMargin, threshold }
  );

  controller.observer = observer;
  elements.forEach((element) => observer.observe(element));

  return controller;
};
