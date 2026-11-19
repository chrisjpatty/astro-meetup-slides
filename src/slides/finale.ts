import "./finale.css";

// Finale: advancing from the bento slide pulls every tile into a gravity well, a flash of light
// covers the swap, and the thanks slide reveals the logo before lifting it to show contact info.

const PULL_MS = 1300; // each tile's fall into the well
const MAX_STAGGER_MS = 260; // outermost tiles start falling this much later
const FLASH_AT_MS = 1250; // flash begins as the last tiles vanish
const SWAP_AT_MS = FLASH_AT_MS + 220; // slide swaps under the brightest part of the flash
const FLASH_MS = 1500;

const SLIDE_W = 1920;
const SLIDE_H = 1080;

// Animations run through the Web Animations API with one easing over the whole effect. (CSS
// keyframes apply easing per segment, which made the tiles stall at every keyframe.)
const PULL_EASE = "cubic-bezier(0.5, 0, 0.9, 0.45)"; // accelerating, like falling inward
const LINEAR = { easing: "linear" };

// Sample the spiral finely so the motion between keyframes stays smooth.
function spiralFrames(bend: number): Keyframe[] {
  const steps = 24;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const p = i / steps;
    const skewX = bend * Math.min(1, p / 0.6);
    const skewY = bend * 0.6 * Math.max(0, (p - 0.4) / 0.6);
    return {
      ...LINEAR,
      offset: p,
      transform: `rotate(${260 * p}deg) scale(${1 - p}) skewX(${skewX}deg) skewY(${skewY}deg)`,
      opacity: p < 0.8 ? 1 : 1 - (p - 0.8) / 0.2,
    };
  });
}

const slides = Array.from(document.querySelectorAll<HTMLElement>(".slide"));
const bento = document.querySelector<HTMLElement>(".slide--bento");
const thanks = document.querySelector<HTMLElement>(".slide--thanks");
const flash = document.querySelector<HTMLElement>(".flash");

if (bento && thanks && flash) {
  const tiles = Array.from(bento.querySelectorAll<HTMLElement>(".tile"));
  let collapsing = false;
  let swapTimer: number | undefined;
  let running: Animation[] = [];

  bento.addEventListener("slide:next", (e) => {
    e.preventDefault();
    if (collapsing) return;
    collapsing = true;
    bento.classList.add("is-collapsing");

    const maxDist = Math.hypot(SLIDE_W / 2, SLIDE_H / 2);
    for (const tile of tiles) {
      // Pivot each tile around the slide center so rotate + scale spirals it into the well.
      const dx = tile.offsetLeft + tile.offsetWidth / 2 - SLIDE_W / 2;
      const dy = tile.offsetTop + tile.offsetHeight / 2 - SLIDE_H / 2;
      tile.style.transformOrigin = `${SLIDE_W / 2 - tile.offsetLeft}px ${SLIDE_H / 2 - tile.offsetTop}px`;
      const timing = {
        duration: PULL_MS,
        delay: (Math.hypot(dx, dy) / maxDist) * MAX_STAGGER_MS,
        easing: PULL_EASE,
        fill: "forwards" as const,
      };
      running.push(
        tile.animate(spiralFrames(Math.sign(dx || 1) * -18), timing),
        // White sheet over the tile brightens it as it nears the well.
        tile.animate(
          [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 0.85 }],
          { ...timing, pseudoElement: "::after" },
        ),
      );
    }

    // Glowing core grows and spins at the center as the tiles fall in.
    const core = { duration: 1500, fill: "forwards" as const, pseudoElement: "::after" };
    running.push(
      bento.animate(
        [{ transform: "scale(0) rotate(0deg)" }, { transform: "scale(2.4) rotate(360deg)" }],
        { ...core, easing: "cubic-bezier(0.55, 0, 0.8, 0.2)" },
      ),
      bento.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1 }], core),
    );

    window.setTimeout(() => {
      for (const animation of flash.getAnimations()) animation.cancel();
      const timing = { duration: FLASH_MS, fill: "forwards" as const };
      flash.animate([{ transform: "scale(0.1)" }, { transform: "scale(2.6)" }], {
        ...timing,
        easing: "cubic-bezier(0.1, 0.8, 0.3, 1)",
      });
      flash.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], timing);
    }, FLASH_AT_MS);

    swapTimer = window.setTimeout(() => {
      document.dispatchEvent(
        new CustomEvent("deck:show", { detail: { index: slides.indexOf(thanks), instant: true } }),
      );
    }, SWAP_AT_MS);
  });

  bento.addEventListener("slide:leave", () => {
    // Reset for the next visit; if the presenter navigated away mid-outro, skip the pending swap.
    window.clearTimeout(swapTimer);
    for (const animation of running) animation.cancel();
    running = [];
    collapsing = false;
    bento.classList.remove("is-collapsing");
  });

  thanks.addEventListener("slide:enter", () => {
    // Start with the logo dead center, then let it rise into its resting place.
    const logo = thanks.querySelector<HTMLElement>(".logo")!;
    const lift = SLIDE_H / 2 - (logo.offsetTop + logo.offsetHeight / 2);
    thanks.style.setProperty("--lift", `${lift}px`);
    thanks.classList.remove("is-revealing");
    void thanks.offsetWidth; // restart the animation on every visit
    thanks.classList.add("is-revealing");
  });
}
