import "./style.css";
import "./slides/ai-chaos";
import "./slides/finale";

const SLIDE_W = 1920;
const SLIDE_H = 1080;

const deck = document.querySelector<HTMLElement>(".deck")!;
const slides = Array.from(document.querySelectorAll<HTMLElement>(".slide"));
const progressBar = document.querySelector<HTMLElement>(".progress__bar")!;
const counter = document.querySelector<HTMLElement>(".counter")!;

let current = 0;

function fit() {
  const scale = Math.min(window.innerWidth / SLIDE_W, window.innerHeight / SLIDE_H);
  document.documentElement.style.setProperty("--scale", String(scale));
}

function indexFromHash(): number {
  const n = Number.parseInt(location.hash.slice(1), 10);
  return Number.isNaN(n) ? 0 : n - 1;
}

function show(index: number) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  // Slides can listen for slide:enter / slide:leave to start and stop their own behavior.
  slides.forEach((slide, i) => {
    const active = i === current;
    if (active === slide.classList.contains("is-active")) return;
    slide.classList.toggle("is-active", active);
    slide.dispatchEvent(new Event(active ? "slide:enter" : "slide:leave"));
  });
  progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
  counter.textContent = `${current + 1} / ${slides.length}`;
  history.replaceState(null, "", `#${current + 1}`);
}

// A slide can cancel slide:next to play an outro, then dispatch deck:show itself when done.
function next() {
  const proceed = slides[current].dispatchEvent(new Event("slide:next", { cancelable: true }));
  if (proceed) show(current + 1);
}

// deck:show jumps to a slide; with instant, the swap skips the cross-fade (e.g. under a flash).
document.addEventListener("deck:show", (e) => {
  const { index, instant } = (e as CustomEvent<{ index: number; instant?: boolean }>).detail;
  if (instant) {
    deck.classList.add("is-instant");
    requestAnimationFrame(() => requestAnimationFrame(() => deck.classList.remove("is-instant")));
  }
  show(index);
});

document.addEventListener("keydown", (e) => {
  switch (e.key) {
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
    case " ":
      e.preventDefault();
      next();
      break;
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
      e.preventDefault();
      show(current - 1);
      break;
    case "Home":
      show(0);
      break;
    case "End":
      show(slides.length - 1);
      break;
    case "f":
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
      break;
  }
});

// Click right two-thirds to advance, left third to go back.
document.addEventListener("click", (e) => {
  if ((e.target as Element).closest("a")) return;
  if (e.clientX < window.innerWidth / 3) show(current - 1);
  else next();
});

window.addEventListener("resize", fit);
window.addEventListener("hashchange", () => show(indexFromHash()));

fit();
show(indexFromHash());
