// Everything that drifts on the home page shares one loop and one wind. The logo is
// the fan: spinning it speeds the wind up, and every section feels it.

import { CLOUD_MARGIN, drawCloud, type Paint } from "./draw";
import { toImage } from "./image";

export type Band = readonly [top: number, bottom: number];

/** Clouds that travel together: one shared speed and a guaranteed gap, so none overlap. */
export interface TrainOptions {
  box: HTMLElement;
  /** Left out for faint far clouds. */
  paint?: Paint;
  count: number;
  size: Band;
  speed: number;
  /** Where the first cloud starts, as a share of the width. */
  start: number;
  /** Position in the decks below, to choose which cloud leads. */
  turn?: number;
  /** Shallow bobbing and leaning, for clouds that should feel distant. */
  distant?: boolean;
  band: (scene: SceneSize) => Band;
}

interface SceneSize {
  width: number;
  height: number;
  /** Clouds shrink with the section on narrow screens. */
  scale: number;
  /** Top and bottom of an element, relative to the section. */
  at: (element: HTMLElement) => Band;
}

interface Cloud {
  element: HTMLElement;
  svg: string;
  bob: number;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Where in its band the cloud flies: 0 is the top, 1 the bottom. */
  level: number;
}

interface Train extends TrainOptions {
  clouds: Cloud[];
  turn: number;
  gap: number;
  bounds: Band;
}

interface Scene {
  host: HTMLElement;
  trains: Train[];
  width: number;
  scale: number;
  visible: boolean;
  measure: () => void;
}

interface Bank {
  /** Two repeats side by side, so it can slide by one and start over. */
  strip: HTMLElement;
  svg: string;
  speed: number;
  x: number;
  period: number;
  visible: boolean;
}

interface Fan {
  swirl: SVGElement;
  gusts: { element: HTMLElement; x: number; y: number; width: number; speed: number }[];
  scene: Scene;
}

const BREEZE = 14;
const HOVER_WIND = 300;
const MAX_WIND = 2600;

// Neighbours are dealt from opposite ends of the deck: big follows small, high follows low.
const SIZES = [0.95, 0.05, 0.6, 0.3, 1, 0.15, 0.75];
const LEVELS = [0.9, 0.1, 0.6, 1, 0.35, 0.75, 0];
const SILHOUETTES = [1, 2, 0, 3, 0, 2, 3];

const between = (a: number, b: number) => a + (b - a) * Math.random();
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const scenes = new Set<Scene>();
const banks = new Set<Bank>();
let fan: Fan | undefined;
let calm: MediaQueryList | undefined;
let frame = 0;
let last = 0;
let velocity = 0;
let angle = 0;
let hovering = false;
let lean = 0;
let cloudId = 0;
let theme: MutationObserver | undefined;

export function blow(strength: number) {
  velocity = Math.min(velocity + strength, MAX_WIND);
}

export function setFanHovered(value: boolean) {
  hovering = value;
}

function wake() {
  if (!calm) {
    calm = matchMedia("(prefers-reduced-motion: reduce)");
    calm.addEventListener("change", wake);
  }
  if (!scenes.size && !banks.size) return;
  if (!theme) {
    theme = new MutationObserver(repaint);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  }
  if (frame || calm.matches) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

function rest() {
  if (scenes.size || banks.size) return;
  cancelAnimationFrame(frame);
  theme?.disconnect();
  theme = undefined;
  frame = 0;
  velocity = 0;
  lean = 0;
  hovering = false;
}

/** The drawings are images with their colours baked in, so a new theme needs new ones. */
function repaint() {
  for (const bank of banks) paintBank(bank);
  for (const scene of scenes)
    for (const train of scene.trains) for (const cloud of train.clouds) paintCloud(cloud);
}

function paintCloud(cloud: Cloud) {
  const { element, svg } = cloud;
  toImage(svg, element).then((image) => {
    if (cloud.svg === svg) element.replaceChildren(image);
  });
}

function paintBank({ strip, svg }: Bank) {
  toImage(svg, strip).then((image) => strip.replaceChildren(image, image.cloneNode()));
}

function tick(now: number) {
  if (calm?.matches) {
    frame = 0;
    return;
  }
  const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
  last = now;
  const target = hovering ? HOVER_WIND : BREEZE;
  velocity += (target - velocity) * (1 - Math.exp(-dt * (hovering && velocity < target ? 5 : 0.9)));
  angle = (angle + velocity * dt) % 360;
  lean += (clamp((velocity - 60) / 110, 0, 14) - lean) * (1 - Math.exp(-dt * 4));
  const wind = 1 + velocity / 38;

  for (const bank of banks) {
    bank.x += bank.speed * wind * 0.6 * dt;
    if (bank.x > 0) bank.x -= bank.period;
    if (bank.visible) placeBank(bank);
  }
  for (const scene of scenes) {
    if (!scene.visible) continue;
    for (const train of scene.trains) drift(scene, train, wind * dt);
    placeClouds(scene, now);
  }
  if (fan?.scene.visible) turnFan(fan, dt);
  frame = requestAnimationFrame(tick);
}

function turnFan({ swirl, gusts, scene }: Fan, dt: number) {
  swirl.style.transform = `rotate(${angle}deg)`;
  const opacity = clamp((velocity - 420) / 2200, 0, 0.5);
  for (const gust of gusts) {
    gust.element.style.opacity = `${opacity}`;
    if (!opacity) continue;
    gust.x += (500 + velocity) * gust.speed * dt;
    if (gust.x > scene.width + 60) gust.x = -gust.width * 2 - Math.random() * 400;
    gust.element.style.transform = `translate3d(${gust.x}px,${gust.y * scene.host.clientHeight}px,0)`;
  }
}

const placeBank = (bank: Bank) => {
  bank.strip.style.transform = `translate3d(${bank.x}px,0,0)`;
};

function placeClouds(scene: Scene, now: number) {
  const margin = CLOUD_MARGIN * scene.scale;
  for (const train of scene.trains) {
    const bob = train.distant ? 2 : 5;
    const skew = -lean * (train.distant ? 0.4 : 1);
    for (const cloud of train.clouds) {
      const y = cloud.y + Math.sin(now / 1900 + cloud.bob) * bob;
      cloud.element.style.transform = `translate3d(${cloud.x - margin}px,${y - margin}px,0) skewX(${skew}deg)`;
    }
  }
}

function recast(train: Train, cloud: Cloud) {
  const turn = train.turn++ % SIZES.length;
  const near = (share: number) => clamp(share + between(-0.08, 0.08), 0, 1);
  const [smallest, largest] = train.size;
  cloud.height = smallest + (largest - smallest) * near(SIZES[turn]);
  cloud.level = near(LEVELS[turn]);
  const drawing = drawCloud({
    id: `cloud${cloudId++}`,
    height: cloud.height,
    silhouette: SILHOUETTES[turn],
    paint: train.paint,
    random: Math.random,
  });
  cloud.width = drawing.width;
  cloud.svg = drawing.svg;
  paintCloud(cloud);
}

function settle(scene: Scene, train: Train, cloud: Cloud) {
  const [top, bottom] = train.bounds;
  const lowest = bottom - cloud.height * scene.scale;
  cloud.y = lowest < top ? lowest : top + (lowest - top) * cloud.level;
  cloud.element.style.width = `${(cloud.width + CLOUD_MARGIN * 2) * scene.scale}px`;
}

/** Moves a train along. A cloud that leaves comes back as a different cloud. */
function drift(scene: Scene, train: Train, distance: number) {
  for (const cloud of train.clouds) cloud.x += train.speed * distance;
  const [first] = train.clouds;
  if (!first || first.x <= scene.width + 60) return;
  const tail = train.clouds[train.clouds.length - 1];
  recast(train, first);
  settle(scene, train, first);
  first.x = Math.min(tail.x - train.gap * between(0.75, 1.25), 0) - first.width * scene.scale - 40;
  train.clouds.push(first);
  train.clouds.shift();
}

function measure(scene: Scene) {
  const { host } = scene;
  const previousWidth = scene.width;
  const top = host.getBoundingClientRect().top;
  scene.width = host.clientWidth;
  scene.scale = clamp(scene.width / 1250, 0.44, 1.2);
  const size: SceneSize = {
    width: scene.width,
    height: host.clientHeight,
    scale: scene.scale,
    at: (element) => {
      const rect = element.getBoundingClientRect();
      return [rect.top - top, rect.bottom - top];
    },
  };

  for (const train of scene.trains) {
    train.bounds = train.band(size);
    for (const cloud of train.clouds) settle(scene, train, cloud);
    const widths = train.clouds.map((cloud) => cloud.width * scene.scale);
    const total = widths.reduce((sum, width) => sum + width, 0);
    train.gap = Math.max(
      90 * scene.scale,
      (scene.width + Math.max(...widths) * 1.3 - total) / train.count,
    );
    let x = previousWidth
      ? (train.clouds[0].x / previousWidth) * scene.width
      : train.start * scene.width - widths[0] / 2;
    train.clouds.forEach((cloud, i) => {
      if (i) x -= widths[i] + train.gap * between(0.75, 1.2);
      cloud.x = x;
    });
  }
  placeClouds(scene, performance.now());
}

/** Watches for size and visibility until the returned function runs. */
function watch(
  host: Element,
  resized: () => void,
  shown: (visible: boolean) => void,
  extra: Element[] = [],
) {
  const sizes = new ResizeObserver(resized);
  for (const element of [host, ...extra]) sizes.observe(element);
  const visibility = new IntersectionObserver(
    (entries) => shown(entries[entries.length - 1].isIntersecting),
    { rootMargin: "120px" },
  );
  visibility.observe(host);
  return () => {
    sizes.disconnect();
    visibility.disconnect();
  };
}

export function addScene(options: {
  host: HTMLElement;
  trains: TrainOptions[];
  /** Elements the bands depend on, measured again when they change size. */
  anchors?: HTMLElement[];
  onMeasure?: () => void;
  fan?: { swirl: SVGElement; gusts: HTMLElement[] };
}): () => void {
  const scene: Scene = {
    host: options.host,
    width: 0,
    scale: 1,
    visible: true,
    trains: options.trains.map((train) => ({
      ...train,
      turn: train.turn ?? Math.floor(Math.random() * SIZES.length),
      clouds: [],
      gap: 0,
      bounds: [0, 0],
    })),
    measure: () => {
      measure(scene);
      options.onMeasure?.();
    },
  };
  for (const train of scene.trains) {
    for (let i = 0; i < train.count; i++) {
      const element = document.createElement("div");
      train.box.append(element);
      const cloud = {
        element,
        svg: "",
        bob: Math.random() * Math.PI * 2,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        level: 0,
      };
      recast(train, cloud);
      train.clouds.push(cloud);
    }
  }
  scene.measure();
  scenes.add(scene);
  if (options.fan) {
    fan = {
      scene,
      swirl: options.fan.swirl,
      gusts: options.fan.gusts.map((element, i) => {
        const width = between(90, 240);
        element.style.width = `${width}px`;
        return {
          element,
          width,
          x: Math.random() * 1400,
          y: 0.1 + i * 0.115,
          speed: between(0.8, 1.4),
        };
      }),
    };
  }
  const unwatch = watch(
    scene.host,
    scene.measure,
    (visible) => {
      scene.visible = visible;
    },
    options.anchors,
  );
  wake();

  return () => {
    unwatch();
    scenes.delete(scene);
    if (fan?.scene === scene) fan = undefined;
    for (const train of scene.trains) for (const cloud of train.clouds) cloud.element.remove();
    rest();
  };
}

/** Slides an endless cloud bank across its box. */
export function addBank(options: {
  box: HTMLElement;
  strip: HTMLElement;
  svg: string;
  speed: number;
}): () => void {
  const { box, strip, svg, speed } = options;
  const bank: Bank = { strip, svg, speed, x: 0, period: 0, visible: true };
  const fit = () => {
    const share = bank.period ? bank.x / bank.period : 0;
    strip.style.width = strip.style.height = "";
    // A box wider than one repeat would see the end of the strip. Whole pixels keep the
    // seam between the two repeats invisible.
    bank.period = Math.ceil(Math.max(strip.getBoundingClientRect().width / 2, box.clientWidth));
    if (bank.period === box.clientWidth) strip.style.height = "auto";
    strip.style.width = `${bank.period * 2}px`;
    bank.x = share * bank.period;
    placeBank(bank);
  };
  fit();
  banks.add(bank);
  paintBank(bank);
  const unwatch = watch(box, fit, (visible) => {
    bank.visible = visible;
  });
  wake();

  return () => {
    unwatch();
    banks.delete(bank);
    rest();
  };
}
