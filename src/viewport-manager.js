import { lazyImages } from "./lazy-images.js";
import { observeReveal } from "./reveal.js";
import { observeSections } from "./sections.js";
import { observeViewport } from "./viewport.js";

export const createViewportManager = (defaults = {}) => {
  const controllers = new Set();

  const track = (controller) => {
    controllers.add(controller);
    return controller;
  };

  return {
    controllers,
    observe(targets, options = {}) {
      return track(observeViewport(targets, { ...defaults.viewport, ...options }));
    },
    lazyImages(targets, options = {}) {
      return track(lazyImages(targets, { ...defaults.lazyImages, ...options }));
    },
    reveal(targets, options = {}) {
      return track(observeReveal(targets, { ...defaults.reveal, ...options }));
    },
    sections(targets, options = {}) {
      return track(observeSections(targets, { ...defaults.sections, ...options }));
    },
    disconnect() {
      controllers.forEach((controller) => controller.disconnect?.());
      controllers.clear();
    },
    destroy() {
      this.disconnect();
    }
  };
};
