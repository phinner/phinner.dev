// Draws the clouds and cloud banks as SVG markup. Strings rather than JSX, because
// the engine deals new clouds while the page runs and turns every drawing into an image.

type Puff = readonly [x: number, y: number, r: number];

/** CSS custom properties a cloud is painted with. */
export interface Paint {
  top: string;
  base: string;
  edge?: string;
  outline?: number;
  /** Highlight on the lit side of every puff. Without one, the shape stays flat. */
  light?: string;
}

type Random = () => number;

const between = (random: Random, a: number, b: number) => a + (b - a) * random();

const circles = (puffs: readonly Puff[]) =>
  puffs
    .map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`)
    .join("");

const rect = (x: number, y: number, width: number, height: number) =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${width.toFixed(1)}" height="${height.toFixed(1)}"/>`;

const bodyGradient = (id: string, y0: number, y1: number, paint: Paint) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}"><stop style="stop-color:var(${paint.top})"/><stop offset="1" style="stop-color:var(${paint.base})"/></linearGradient>`;

const lightGradient = (id: string, light: string) =>
  `<linearGradient id="${id}l" x1=".62" x2=".42" y1="0" y2=".78"><stop style="stop-color:var(${light});stop-opacity:var(--lit)"/><stop offset="1" style="stop-color:var(${light})" stop-opacity="0"/></linearGradient>`;

/** Inner shading is blurred, then clipped to the silhouette: soft inside, crisp outside. */
const shadingDefs = (
  id: string,
  silhouette: string,
  blur: string,
  [x, y, width, height]: readonly [number, number, number, number],
) =>
  `<clipPath id="${id}c">${silhouette}</clipPath><filter id="${id}b" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/></filter>`;

const shading = (id: string, inner: string) =>
  `<g clip-path="url(#${id}c)"><g filter="url(#${id}b)">${inner}</g></g>`;

/** Repainting the body under each highlight hides the puffs behind it: solid volumes, no lines. */
const litPuffs = (id: string, puffs: readonly Puff[]) =>
  [...puffs]
    .sort((a, b) => b[2] - a[2])
    .map((puff) => {
      const circle = circles([puff]);
      return `<g fill="url(#${id})">${circle}</g><g fill="url(#${id}l)">${circle}</g>`;
    })
    .join("");

/** Radii as shares of the cloud's height: the body, then the puffs on either side of it. */
type Silhouette = (random: Random) => [body: number, long: number[], short: number[]];

const silhouettes: readonly Silhouette[] = [
  // a heap
  (r) => [
    between(r, 0.37, 0.42),
    [between(r, 0.27, 0.34), between(r, 0.215, 0.26), between(r, 0.14, 0.175)],
    [between(r, 0.27, 0.34), between(r, 0.215, 0.26)],
  ],
  // long, leaning to one side
  (r) => [
    between(r, 0.36, 0.39),
    [between(r, 0.33, 0.36), between(r, 0.27, 0.3), between(r, 0.2, 0.23), between(r, 0.14, 0.16)],
    [between(r, 0.22, 0.26)],
  ],
  // small and plump
  (r) => [between(r, 0.4, 0.44), [between(r, 0.25, 0.3)], [between(r, 0.2, 0.24)]],
  // two humps
  (r) => [
    between(r, 0.36, 0.39),
    [between(r, 0.23, 0.26), between(r, 0.33, 0.36), between(r, 0.22, 0.25)],
    [between(r, 0.25, 0.29), between(r, 0.16, 0.19)],
  ],
];

/**
 * Round puffs resting on one flat base. Every puff peaks above its bigger neighbour's
 * waist, so the outline opens into soft valleys instead of pinched notches.
 */
function puffsOf(random: Random, height: number, silhouette: number) {
  const [bodyShare, long, short] = silhouettes[silhouette](random);
  const body = height * bodyShare;
  const puffs: Puff[] = [[0, body, body]];
  const tail = random() < 0.5 ? -1 : 1;

  for (const side of [-1, 1]) {
    let x = 0;
    let previous = body;
    const shares = side === tail ? long : short;
    shares.forEach((share, i) => {
      const r = height * share;
      const last = i === shares.length - 1;
      // Only the last puff on a side has to sit on the base.
      const lift = last ? 0 : i ? between(random, 0.02, 0.08) : between(random, 0.12, 0.19);
      x +=
        side *
        (previous + r) *
        (last && i ? between(random, 0.62, 0.7) : between(random, 0.68, 0.8));
      puffs.push([x, height - r - height * lift, r]);
      previous = r;
    });
  }

  const left = Math.min(...puffs.map(([x, , r]) => x - r));
  const right = Math.max(...puffs.map(([x, , r]) => x + r));
  const sorted = puffs
    .map(([x, y, r]): Puff => [x - left, y, r])
    .sort((first, second) => first[0] - second[0]);
  // One more puff inside the silhouette gives the cloud a front.
  const frontRadius = height * between(random, 0.28, 0.32);
  const front: Puff = [
    -left - tail * body * between(random, 0.4, 0.65),
    height - frontRadius,
    frontRadius,
  ];
  return { puffs: sorted, front, width: right - left };
}

/** Room around a cloud's drawing for its outline. */
export const CLOUD_MARGIN = 8;

const openSvg = (x: number, y: number, width: number, height: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width.toFixed(1)} ${height.toFixed(1)}" width="${width.toFixed(1)}" height="${height.toFixed(1)}" preserveAspectRatio="none">`;

export function drawCloud(options: {
  id: string;
  height: number;
  silhouette: number;
  /** Left out for the faint far clouds, which are one flat white shape. */
  paint?: Paint;
  random: Random;
}): { width: number; svg: string } {
  const { id, height, paint, random } = options;
  const { puffs, front, width } = puffsOf(random, height, options.silhouette);
  const first = puffs[0];
  const last = puffs[puffs.length - 1];
  const base = Math.min(first[2], last[2]);
  const silhouette =
    circles(puffs) +
    rect(first[0], height - base, last[0] - first[0], base) +
    puffs
      .slice(1, -1)
      .map(([x, y, r]) => rect(x - r * 0.8, y, r * 1.6, height - y))
      .join("");
  const open = openSvg(
    -CLOUD_MARGIN,
    -CLOUD_MARGIN,
    width + CLOUD_MARGIN * 2,
    height + CLOUD_MARGIN * 2,
  );
  if (!paint) return { width, svg: `${open}<g fill="#fff">${silhouette}</g></svg>` };

  const outline = paint.edge
    ? `<g style="fill:var(${paint.edge});stroke:var(${paint.edge})" stroke-width="${paint.outline ?? 6}">${silhouette}</g>`
    : "";
  const defs = paint.light
    ? lightGradient(id, paint.light) +
      shadingDefs(id, silhouette, (height * 0.05).toFixed(1), [-20, -20, width + 40, height + 40])
    : "";
  return {
    width,
    svg: `${open}<defs>${bodyGradient(id, 0, height, paint)}${defs}</defs>${outline}<g fill="url(#${id})">${silhouette}</g>${paint.light ? shading(id, litPuffs(id, [...puffs, front])) : ""}</svg>`,
  };
}

export interface BankShape {
  paint: Paint;
  /** Height of the base line, in a 100-unit tall drawing. */
  base: number;
  /** Smallest and largest puff. */
  radius: readonly [number, number];
  /** Puff sizes in order, as shares of the radius range. Its length sets the rhythm. */
  rhythm: readonly number[];
  swell: number;
  phase: number;
  /** Length of one repeat. */
  period?: number;
  /** Fades the lower half into this colour, so the bank melts into what lies below it. */
  melt?: string;
}

const BANK_PERIOD = 1500;
/** Swells rise above the 100 units a bank stands on, and it runs a little below them. */
const BANK_TOP = -32;
const BANK_HEIGHT = 136;

/** Width over height of one repeat. */
export const bankRatio = (shape: BankShape) => (shape.period ?? BANK_PERIOD) / BANK_HEIGHT;

/** One repeat of an endless bank of clouds. Its two ends meet. */
export function drawBank(id: string, random: Random, shape: BankShape): string {
  const { paint, base, rhythm, swell, phase, melt } = shape;
  const period = shape.period ?? BANK_PERIOD;
  const [smallest, largest] = shape.radius;

  const line: { x: number; r: number }[] = [];
  for (let x = 0, i = 0; x < period; i++) {
    const share = rhythm[i % rhythm.length] * between(random, 0.88, 1.12);
    const r = smallest + (largest - smallest) * share;
    const previous = line[line.length - 1];
    if (previous) x += (previous.r + r) * 0.82;
    line.push({ x, r });
  }
  const end = line[line.length - 1];
  const fit = period / (end.x + (end.r + line[0].r) * 0.82);
  const lift = (x: number) =>
    swell *
    (Math.sin((x / period) * Math.PI * 6 + phase) +
      0.6 * Math.sin((x / period) * Math.PI * 4 + phase * 2));

  const puffs = [-1, 0, 1]
    .flatMap((repeat) =>
      line.map(({ x, r }): Puff => [x * fit + repeat * period, base - lift(x * fit), r]),
    )
    .filter(([x, , r]) => x + r > -20 && x - r < period + 20);
  const silhouette =
    circles(puffs) +
    puffs.map(([x, y, r]) => rect(x - r * 0.86, y, r * 1.72, 160 - y)).join("") +
    rect(-20, base + swell * 1.6, period + 40, 160);

  const outline = paint.edge
    ? `<g style="fill:var(${paint.edge});stroke:var(${paint.edge})" stroke-width="${paint.outline ?? 6}">${silhouette}</g>`
    : "";
  const defs = [bodyGradient(id, base - largest - swell, Math.min(base + swell + 6, 94), paint)];
  let shaded = "";
  if (paint.light) {
    defs.push(
      lightGradient(id, paint.light),
      shadingDefs(id, silhouette, "4.5", [-40, BANK_TOP - 20, period + 80, 220]),
    );
    shaded = shading(id, litPuffs(id, puffs));
    if (melt) {
      defs.push(
        `<linearGradient id="${id}m" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="52" y2="96"><stop style="stop-color:var(${melt});stop-opacity:0"/><stop offset="1" style="stop-color:var(${melt})"/></linearGradient>`,
      );
      shaded += `<g clip-path="url(#${id}c)"><rect x="-20" y="-20" width="${period + 40}" height="200" fill="url(#${id}m)"/></g>`;
    }
  }
  return `${openSvg(0, BANK_TOP, period, BANK_HEIGHT)}<defs>${defs.join("")}</defs>${outline}<g fill="url(#${id})">${silhouette}</g>${shaded}</svg>`;
}
