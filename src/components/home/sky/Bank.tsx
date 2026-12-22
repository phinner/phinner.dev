import { onSettled } from "solid-js";
import { mulberry32 } from "../../CloudShape";
import styles from "./Bank.module.css";
import { type BankShape, bankRatio, drawBank } from "./draw";
import { addBank } from "./engine";

/**
 * One endless row of clouds, filling its positioned parent. The server sends the drawing
 * itself, so the page has its horizon on first paint; the engine swaps in images of it.
 */
export function Bank(props: { id: string; seed: number; speed: number; shape: BankShape }) {
  let box: HTMLDivElement | undefined;
  let strip: HTMLDivElement | undefined;
  const svg = drawBank(props.id, mulberry32(props.seed), props.shape);
  onSettled(() => {
    if (box && strip) return addBank({ box, strip, svg, speed: props.speed });
  });

  return (
    <div ref={box} class={styles.bank} aria-hidden="true">
      <div
        ref={strip}
        class={styles.strip}
        style={{ "--ratio": bankRatio(props.shape) * 2 }}
        innerHTML={svg.repeat(2)}
      />
    </div>
  );
}
