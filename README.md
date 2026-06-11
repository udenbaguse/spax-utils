# spax-utils

Small viewport utilities for single-page apps: lazy media, reveal animations, active sections, and cleanup-friendly observers.

`spax-utils` is framework-agnostic. Use it in plain HTML, React, Vue, Svelte, Astro islands, or any app that needs lightweight scroll/viewport behavior without shipping a large animation package.

## Features

- Lazy load `<img>`, `<picture>`, and CSS background images.
- Adds native hints like `loading="lazy"`, `decoding="async"`, and `fetchpriority="low"`.
- Reveal elements when they enter the viewport.
- Keep navigation links active while scrolling sections.
- Shared controller API with `disconnect()` for SPA route cleanup.
- Respects `prefers-reduced-motion` by default for reveal animations.
- No dependencies.

## Install

```bash
npm install spax-utils
```

## Quick Start

```js
import { createViewportManager } from "spax-utils";

const viewport = createViewportManager();

viewport.lazyImages();
viewport.reveal(".reveal");
viewport.sections("section[id]", {
  linkSelector: ".nav-link"
});

// Call this when a SPA route/page is destroyed.
// viewport.disconnect();
```

## Lazy Images

Use `data-src` for deferred image sources:

```html
<img
  data-src="/images/project.jpg"
  alt="Finished painting project"
  width="800"
  height="600"
/>
```

```js
import { lazyImages } from "spax-utils";

const controller = lazyImages("img[data-src]", {
  rootMargin: "250px 0px",
  loadedClass: "is-loaded",
  onLoad: (target) => target.classList.add("fade-in")
});
```

For `<picture>`:

```html
<picture data-lazy>
  <source data-srcset="/images/project.avif" type="image/avif" />
  <source data-srcset="/images/project.webp" type="image/webp" />
  <img data-src="/images/project.jpg" alt="Project" width="800" height="600" />
</picture>
```

For background images:

```html
<div class="hero-photo" data-bg-src="/images/hero.jpg"></div>
```

```js
lazyImages("[data-bg-src]");
```

## Reveal on Scroll

```css
.reveal {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.reveal.show {
  opacity: 1;
  transform: translateY(0);
}
```

```js
import { observeReveal } from "spax-utils";

observeReveal(".reveal", {
  className: "show",
  rootMargin: "80px 0px",
  once: true
});
```

## Active Sections

```html
<nav>
  <a class="nav-link" href="#services">Services</a>
  <a class="nav-link" href="#work">Work</a>
</nav>

<section id="services"></section>
<section id="work"></section>
```

```js
import { observeSections } from "spax-utils";

observeSections("section[id]", {
  linkSelector: ".nav-link",
  activeClass: "active",
  rootMargin: "-35% 0px -55% 0px"
});
```

## Generic Viewport Observer

```js
import { observeViewport } from "spax-utils";

const controller = observeViewport(".metric", {
  once: true,
  threshold: 0.4,
  onEnter: (element) => {
    element.dataset.visible = "true";
  }
});
```

Every observer returns a controller:

```js
controller.refresh();
controller.unobserve(element);
controller.disconnect();
```

## SPA Cleanup Examples

React:

```jsx
import { useEffect } from "react";
import { createViewportManager } from "spax-utils";

export function Page() {
  useEffect(() => {
    const viewport = createViewportManager();

    viewport.lazyImages();
    viewport.reveal(".reveal");
    viewport.sections("section[id]", { linkSelector: ".nav-link" });

    return () => viewport.disconnect();
  }, []);

  return null;
}
```

Vue:

```js
import { onMounted, onUnmounted } from "vue";
import { createViewportManager } from "spax-utils";

let viewport;

onMounted(() => {
  viewport = createViewportManager();
  viewport.lazyImages();
  viewport.reveal(".reveal");
});

onUnmounted(() => {
  viewport?.disconnect();
});
```

## API

```js
lazyImages(targets?, options?)
loadLazyImage(element, options?)
observeReveal(targets?, options?)
observeSections(targets?, options?)
observeViewport(targets, options?)
createViewportManager(defaults?)
```

Common target values:

- CSS selector string, for example `".reveal"`.
- Single `Element`.
- `NodeList`, array, or any iterable of elements.

## Publish

From this folder:

```bash
npm run check
npm run pack:dry
npm publish
```

For a scoped package, change the `name` in `package.json` to something like `@your-scope/spax-utils`.

## Browser Support

`spax-utils` is built on `IntersectionObserver`. Browsers without it load deferred images immediately and reveal elements without scroll observation.

## License

MIT
