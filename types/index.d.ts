export type SpaxTargets =
  | string
  | Element
  | Iterable<Element>
  | ArrayLike<Element>
  | null
  | undefined;

export interface SpaxController {
  elements: Element[];
  observer: IntersectionObserver | null;
  observe(targets: SpaxTargets): this;
  unobserve(target: Element): this;
  refresh(targets?: SpaxTargets): this;
  disconnect(): void;
}

export interface ObserveViewportOptions {
  context?: ParentNode;
  root?: Element | Document | null;
  rootMargin?: string;
  threshold?: number | number[];
  once?: boolean;
  disabled?: boolean;
  onEnter?: (
    element: Element,
    entry: IntersectionObserverEntry | Partial<IntersectionObserverEntry>,
    controller: SpaxController
  ) => void;
  onExit?: (
    element: Element,
    entry: IntersectionObserverEntry,
    controller: SpaxController
  ) => void;
  onChange?: (
    entry: IntersectionObserverEntry,
    controller: SpaxController
  ) => void;
}

export interface LazyImagesOptions
  extends Pick<
    ObserveViewportOptions,
    "context" | "root" | "rootMargin" | "threshold"
  > {
  nativeLoading?: "lazy" | "eager" | "auto" | false;
  decoding?: "async" | "sync" | "auto" | false;
  fetchPriority?: "high" | "low" | "auto" | false;
  loadingClass?: string;
  loadedClass?: string;
  errorClass?: string;
  decode?: boolean;
  preloadBackground?: boolean;
  removeDataAttributes?: boolean;
  onEnter?: ObserveViewportOptions["onEnter"];
  onLoad?: (target: Element, image: HTMLImageElement | null) => void;
  onError?: (target: Element, error: unknown) => void;
}

export interface RevealOptions
  extends Pick<
    ObserveViewportOptions,
    "context" | "root" | "rootMargin" | "threshold" | "once"
  > {
  className?: string;
  respectReducedMotion?: boolean;
  disabled?: boolean;
  disabledOnMobile?: boolean;
  mobileQuery?: string;
  onReveal?: (
    element: Element,
    entry: IntersectionObserverEntry | null,
    controller: SpaxController | null
  ) => void;
  onHide?: (
    element: Element,
    entry: IntersectionObserverEntry,
    controller: SpaxController
  ) => void;
}

export interface ObserveSectionsOptions
  extends Pick<
    ObserveViewportOptions,
    "context" | "root" | "rootMargin" | "threshold"
  > {
  activeClass?: string;
  links?: SpaxTargets;
  linkSelector?: string;
  onActive?: (
    id: string,
    links: Element[],
    entry: IntersectionObserverEntry | null
  ) => void;
}

export interface SectionController extends SpaxController {
  setActive(id: string, entry?: IntersectionObserverEntry | null): void;
  clearActive(): void;
}

export interface ViewportManager {
  controllers: Set<SpaxController>;
  observe(targets: SpaxTargets, options?: ObserveViewportOptions): SpaxController;
  lazyImages(targets?: SpaxTargets, options?: LazyImagesOptions): SpaxController;
  reveal(targets?: SpaxTargets, options?: RevealOptions): SpaxController;
  sections(targets?: SpaxTargets, options?: ObserveSectionsOptions): SectionController;
  disconnect(): void;
  destroy(): void;
}

export interface ViewportManagerDefaults {
  viewport?: ObserveViewportOptions;
  lazyImages?: LazyImagesOptions;
  reveal?: RevealOptions;
  sections?: ObserveSectionsOptions;
}

export const DEFAULT_LAZY_IMAGE_SELECTOR: string;

export function observeViewport(
  targets: SpaxTargets,
  options?: ObserveViewportOptions
): SpaxController;

export function lazyImages(
  targets?: SpaxTargets,
  options?: LazyImagesOptions
): SpaxController;

export function loadLazyImage(
  target: Element,
  options?: LazyImagesOptions
): Element;

export function observeReveal(
  targets?: SpaxTargets,
  options?: RevealOptions
): SpaxController;

export function observeSections(
  targets?: SpaxTargets,
  options?: ObserveSectionsOptions
): SectionController;

export function createViewportManager(
  defaults?: ViewportManagerDefaults
): ViewportManager;
