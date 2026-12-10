export const ROTATION_INTERVAL = 5000;

export function wrapSlide(index, count) {
  return ((index % count) + count) % count;
}

export function initHomepageSlider(root, { reducedMotion, clock }) {
  const slides = [...root.querySelectorAll("[data-slider-slide]")];
  const dots = [...root.querySelectorAll("[data-slider-dot]")];
  const viewport = root.querySelector("[data-slider-viewport]");
  const controls = root.querySelector("[data-slider-controls]");
  const toggle = root.querySelector("[data-slider-toggle]");
  const previous = root.querySelector("[data-slider-previous]");
  const next = root.querySelector("[data-slider-next]");
  let index = 0;
  let timer;
  let pointerWasPlaying;

  function showSlide(target) {
    index = wrapSlide(target, slides.length);
    slides.forEach((slide, position) => {
      slide.hidden = index !== position;
    });
    dots.forEach((dot, position) => {
      if (index === position) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function setPlaying(playing) {
    clock.clearInterval(timer);
    timer = playing
      ? clock.setInterval(() => showSlide(index + 1), ROTATION_INTERVAL)
      : undefined;
    toggle.textContent = playing ? "Pause" : "Resume";
    viewport.setAttribute("aria-live", playing ? "off" : "polite");
  }

  root.addEventListener("focusin", (event) => {
    // Rotation would hide focused content inside the active slide.
    if (!root.contains(event.relatedTarget) || viewport.contains(event.target))
      setPlaying(false);
  });
  toggle.addEventListener("pointerdown", () => {
    pointerWasPlaying = timer !== undefined;
  });
  toggle.addEventListener("pointercancel", () => {
    pointerWasPlaying = undefined;
  });
  toggle.addEventListener("click", (event) => {
    // Pointer focus can pause rotation before the click reaches the button.
    const wasPlaying =
      event.detail > 0 && pointerWasPlaying !== undefined
        ? pointerWasPlaying
        : timer !== undefined;
    pointerWasPlaying = undefined;
    setPlaying(!wasPlaying);
  });
  previous.addEventListener("click", () => showSlide(index - 1));
  next.addEventListener("click", () => showSlide(index + 1));
  dots.forEach((dot, position) => {
    dot.addEventListener("click", () => showSlide(position));
  });
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) setPlaying(false);
  });

  showSlide(0);
  setPlaying(!reducedMotion.matches);
  controls.hidden = false;
}

if (typeof document !== "undefined") {
  const slider = document.querySelector("[data-homepage-slider]");
  if (slider) {
    initHomepageSlider(slider, {
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
      clock: window,
    });
  }
}
