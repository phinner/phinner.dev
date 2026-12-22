import { Dynamic } from "@solidjs/web";
import { For } from "solid-js";
import styles from "./Gears.module.css";
import type { SceneProps } from "./ProjectTile";

const TEETH = 48;
const VALLEY = 38;
const HOLE = 16;
/** One tooth, as shares of its slice of the circle. */
const TOOTH = [
  [0, TEETH],
  [0.28, TEETH],
  [0.42, VALLEY],
  [0.86, VALLEY],
] as const;
const SECONDS_PER_TOOTH = 2.4;

function cog(teeth: number): string {
  const points = Array.from({ length: teeth }, (_, tooth) =>
    TOOTH.map(([share, radius]) => {
      const turn = ((tooth + share) / teeth) * Math.PI * 2;
      return `${(radius * Math.cos(turn)).toFixed(1)} ${(radius * Math.sin(turn)).toFixed(1)}`;
    }),
  ).flat();
  return `M${points.join("L")}Z M${HOLE} 0A${HOLE} ${HOLE} 0 1 0 ${-HOLE} 0A${HOLE} ${HOLE} 0 1 0 ${HOLE} 0Z`;
}

// Centre and radius in rem from the logo. Speeds follow the tooth count, as in a real train.
const gears = [
  { x: -12.2, y: -4.6, radius: 5.6, teeth: 12, reverse: false },
  { x: -5.2, y: -10.6, radius: 3.8, teeth: 8, reverse: true },
  { x: 12.4, y: 4.6, radius: 6.4, teeth: 14, reverse: false },
  { x: 12.6, y: -7.2, radius: 5, teeth: 11, reverse: true },
  { x: -11, y: 6.8, radius: 5.1, teeth: 11, reverse: true },
].map(({ x, y, radius, teeth, reverse }) => ({
  path: cog(teeth),
  reverse,
  style: `--x:${x}rem;--y:${y}rem;--radius:${radius}rem;--turn:${(teeth * SECONDS_PER_TOOTH).toFixed(1)}s`,
}));

/** Imperium's logo is a cog, so it gets a machine to turn. */
export function Gears(props: SceneProps) {
  return (
    <div class={styles.scene}>
      <For each={gears}>
        {(gear) => (
          <svg
            class={{ [styles.gear]: true, [styles.reverse]: gear.reverse }}
            style={gear.style}
            viewBox="-50 -50 100 100"
            aria-hidden="true"
          >
            <path d={gear.path} fill-rule="evenodd" />
          </svg>
        )}
      </For>
      <div class={styles.hub}>
        <Dynamic component={props.logo} />
      </div>
    </div>
  );
}
