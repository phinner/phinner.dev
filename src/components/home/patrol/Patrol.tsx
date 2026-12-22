import { Dynamic } from "@solidjs/web";
import { For } from "solid-js";
import { mulberry32 } from "../../CloudShape";
import { BanIcon } from "../../Icon";
import type { SceneProps } from "../ProjectTile";
import styles from "./Patrol.module.css";

const PIECES = 4;

/** The deleted block bursts into a grid of pieces, each flying away from the middle. */
const pieces = (() => {
  const random = mulberry32(8);
  const jitter = () => (random() - 0.5) * 0.8;
  return Array.from({ length: PIECES * PIECES }, (_, i) => {
    const x = i % PIECES;
    const y = Math.floor(i / PIECES);
    const share = (cell: number) => `${((cell / (PIECES - 1)) * 100).toFixed(1)}%`;
    const flight = [(x - 1.5) * 1.3 + jitter(), (y - 1.5) * 1.1 - 0.8 + jitter()];
    return `--x:${share(x)};--y:${share(y)};--dx:${flight[0].toFixed(1)}rem;--dy:${flight[1].toFixed(1)}rem;--spin:${Math.round((random() - 0.5) * 240)}deg`;
  });
})();

/** NoHorny doing its rounds: it scans three blocks, passes two and deletes the third. */
export function Patrol(props: SceneProps) {
  return (
    <div class={styles.scene}>
      <div class={styles.stage}>
        <div class={styles.logo}>
          <Dynamic component={props.logo} />
        </div>
        <div class={styles.row} aria-hidden="true">
          <div class={styles.block}>
            <span class={`${styles.picture} ${styles.cube}`} />
            <span class={`${styles.verdict} ${styles.first}`}>SAFE</span>
          </div>
          <div class={styles.block}>
            <span class={`${styles.picture} ${styles.smiley}`} />
            <span class={`${styles.verdict} ${styles.second}`}>SAFE</span>
          </div>
          <div class={styles.block}>
            <span class={styles.gone}>
              <BanIcon />
            </span>
            <span class={styles.shaking}>
              <span class={`${styles.picture} ${styles.unsafe}`} />
              <span class={styles.pieces}>
                <For each={pieces}>{(piece) => <i style={piece} />}</For>
              </span>
            </span>
            <span class={`${styles.verdict} ${styles.third}`}>NSFW</span>
          </div>
          <span class={styles.beam} />
        </div>
      </div>
    </div>
  );
}
