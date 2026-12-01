import "./ai-chaos.css";

// Slide 3: "Agents" in ~30 styles plus reaction GIFs, piling up in a rolling stack.

const TICK_MS = 75; // ~13 new layers per second
const MAX_LAYERS = 60; // oldest layers drop off beyond this
const GIF_EVERY = 3; // every Nth layer is a GIF
const PREFILL_LAYERS = 40; // layers already on screen when the slide opens

const SLIDE_W = 1920;
const SLIDE_H = 1080;

const GIFS: { src: string; w: number; h: number }[] = [
  { src: "/gifs/jon-stewart-mind-blown.gif", w: 347, h: 404 },
  { src: "/gifs/kramer-mind-blown.gif", w: 443, h: 312 },
  { src: "/gifs/tim-eric-mind-blown.gif", w: 200, h: 200 },
  { src: "/gifs/homer-head-explode.gif", w: 480, h: 360 },
  { src: "/gifs/this-is-fine.gif", w: 480, h: 270 },
  { src: "/gifs/zach-calculating.gif", w: 480, h: 206 },
  { src: "/gifs/lion-king-scared.gif", w: 250, h: 150 },
  { src: "/gifs/office-nervous.gif", w: 250, h: 141 },
  { src: "/gifs/michael-scott-no.gif", w: 220, h: 220 },
  { src: "/gifs/dr-phil-wow.gif", w: 443, h: 259 },
  { src: "/gifs/freak-out-panic.gif", w: 310, h: 174 },
  { src: "/gifs/kevin-bacon-calm-down.gif", w: 480, h: 360 },
  { src: "/gifs/big-bang-nervous.gif", w: 250, h: 231 },
  { src: "/gifs/gambino-mind-blown.gif", w: 480, h: 480 },
];

function pixelWord(): string {
  // 5×7 pixel glyphs for A G E N T S.
  const glyphs = [
    [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
    ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
    ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  ];
  const rows = glyphs[0].map((_, y) => glyphs.map((g) => g[y]).join("."));
  const cell = 30;
  const rects = rows.flatMap((row, y) =>
    [...row].flatMap((c, x) =>
      c === "#" ? [`<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}"/>`] : [],
    ),
  );
  return `<svg width="${rows[0].length * cell}" height="${rows.length * cell}">${rects.join("")}</svg>`;
}

function segmentWord(): string {
  // Seven-segment digits spelling A G E n t S.
  const t = 22;
  const W = 140;
  const H = 240;
  const GAP = 60;
  const seg: Record<string, [number, number, number, number]> = {
    a: [t, 0, W - 2 * t, t],
    b: [W - t, t, t, H / 2 - 1.5 * t],
    c: [W - t, H / 2 + t / 2, t, H / 2 - 1.5 * t],
    d: [t, H - t, W - 2 * t, t],
    e: [0, H / 2 + t / 2, t, H / 2 - 1.5 * t],
    f: [0, t, t, H / 2 - 1.5 * t],
    g: [t, H / 2 - t / 2, W - 2 * t, t],
  };
  const letters = ["abcefg", "acdef", "adefg", "ceg", "defg", "acdfg"];
  const digit = (lit: string, dx: number) =>
    Object.entries(seg)
      .map(
        ([k, [x, y, w, h]]) =>
          `<rect class="${lit.includes(k) ? "on" : "off"}" x="${x + dx}" y="${y}" width="${w}" height="${h}" rx="${t / 2}"/>`,
      )
      .join("");
  const width = letters.length * W + (letters.length - 1) * GAP + 40;
  return `<svg viewBox="-20 -20 ${width} ${H + 40}" width="${width}">${letters.map((l, i) => digit(l, i * (W + GAP))).join("")}</svg>`;
}

const STYLES: string[] = [
  `<div class="s-meme">Agents</div>`,
  `<div class="s-neon">Agents</div>`,
  `<div class="s-chrome">Agents</div>`,
  `<div class="s-comic">Agents</div>`,
  `<div class="s-zapfino">Agents</div>`,
  `<div class="s-typewriter">Agents</div>`,
  `<div class="s-terminal"><span class="dim">$ </span>agents<span class="blink">_</span></div>`,
  `<div class="s-extrude">Agents</div>`,
  `<div class="s-outline">Agents</div>`,
  `<div class="s-vogue">Agents</div>`,
  `<div class="s-papyrus">Agents</div>`,
  `<div class="s-chalk">Agents</div>`,
  `<div class="s-sticky">Agents</div>`,
  `<div class="s-copper">Agents</div>`,
  `<div class="s-glitch">Agents</div>`,
  `<div class="s-rainbow">Agents</div>`,
  `<div class="s-medieval">Agents</div>`,
  `<div class="s-sticker">Agents</div>`,
  `<div class="s-stencil">Agents</div>`,
  `<div class="s-wordart">Agents</div>`,
  `<div class="s-bubble">Agents</div>`,
  `<div class="s-ransom"><span>A</span><span>g</span><span>E</span><span>n</span><span>T</span><span>s</span></div>`,
  `<div class="s-lcd">${segmentWord()}</div>`,
  `<div class="s-newspaper">Agents</div>`,
  `<div class="s-barber">Agents</div>`,
  `<div class="s-stone">Agents</div>`,
  `<div class="s-draw"><svg viewBox="0 0 1300 420" width="1300"><text x="650" y="310" text-anchor="middle">Agents</text></svg></div>`,
  `<div class="s-ink">Agents</div>`,
  `<div class="s-fire">Agents</div>`,
  `<div class="s-pixel">${pixelWord()}</div>`,
  `<div class="s-wedding">Agents</div>`,
  `<div class="s-brand">Agents</div>`,
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

// Draws every item once in random order before repeating, never the same item twice in a row.
function shuffleBag<T>(items: T[]): () => T {
  let pool: T[] = [];
  let last: T | undefined;
  return () => {
    if (pool.length === 0) {
      pool = [...items].sort(() => Math.random() - 0.5);
      if (pool[0] === last && pool.length > 1) pool.push(pool.shift()!);
    }
    last = pool.shift()!;
    return last;
  };
}

const nextStyle = shuffleBag(STYLES);
const nextGif = shuffleBag(GIFS);

// GIFs are spread over a 4×3 grid of zones; each zone is used once before any repeats.
const ZONE_COLS = 4;
const ZONE_ROWS = 3;
const nextZone = shuffleBag(
  Array.from({ length: ZONE_COLS * ZONE_ROWS }, (_, i) => ({
    x: ((i % ZONE_COLS) + 0.5) * (SLIDE_W / ZONE_COLS),
    y: (Math.floor(i / ZONE_COLS) + 0.5) * (SLIDE_H / ZONE_ROWS),
  })),
);

function makeWord(): HTMLElement {
  const el = document.createElement("div");
  el.className = "chaos-word";
  el.innerHTML = nextStyle();
  return el;
}

function makeGif(): HTMLElement {
  const gif = nextGif();
  const width = rand(360, 640);
  const height = (width / gif.w) * gif.h;
  const el = document.createElement("img");
  el.className = "chaos-gif";
  el.src = gif.src;
  el.alt = "";
  el.style.width = `${width}px`;
  // Center on the zone with some jitter, keeping most of the GIF on screen.
  const zone = nextZone();
  const cx = zone.x + rand(-0.3, 0.3) * (SLIDE_W / ZONE_COLS);
  const cy = zone.y + rand(-0.3, 0.3) * (SLIDE_H / ZONE_ROWS);
  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
  el.style.left = `${clamp(cx - width / 2, -40, SLIDE_W - width + 40)}px`;
  el.style.top = `${clamp(cy - height / 2, -40, SLIDE_H - height + 40)}px`;
  el.style.setProperty("--tilt", `${rand(-12, 12)}deg`);
  return el;
}

for (const gif of GIFS) new Image().src = gif.src;

const slide = document.querySelector<HTMLElement>(".slide--ai-chaos");
const stage = slide?.querySelector<HTMLElement>(".chaos");

if (slide && stage) {
  let timer: number | undefined;
  let count = 0;

  const tick = () => {
    count++;
    stage.append(count % GIF_EVERY === 0 ? makeGif() : makeWord());
    while (stage.childElementCount > MAX_LAYERS) stage.firstElementChild!.remove();
  };

  slide.addEventListener("slide:enter", () => {
    // Pre-fill so the slide opens mid-chaos; the static class skips the entrance animation.
    for (let i = 0; i < PREFILL_LAYERS; i++) tick();
    for (const el of stage.children) el.classList.add("is-static");
    tick();
    timer = window.setInterval(tick, TICK_MS);
  });

  slide.addEventListener("slide:leave", () => {
    window.clearInterval(timer);
    stage.replaceChildren();
    count = 0;
  });
}
