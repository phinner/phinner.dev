import { For } from "solid-js";
import { mulberry32 } from "../../CloudShape";
import styles from "./Stars.module.css";

/** Each group twinkles as one, at its own pace. One animation per star is a lot of layers. */
const TWINKLES = [3.1, 4, 4.7, 5.6];

/** A fixed patch of night sky. Seeded, so the server and the browser agree on it. */
export function Stars(props: { count: number; seed: number }) {
  const random = mulberry32(props.seed);
  const between = (a: number, b: number) => a + (b - a) * random();
  const stars = Array.from({ length: props.count }, () => {
    const big = random() > 0.86;
    const size = big ? 4 : random() > 0.5 ? 3 : 2;
    return {
      twinkle: random() > 0.65 ? Math.floor(random() * TWINKLES.length) : undefined,
      style: `left:${between(0, 100).toFixed(1)}%;top:${(2 + random() ** 1.3 * 92).toFixed(1)}%;width:${size}px;height:${size}px;--glow:${between(big ? 0.6 : 0.25, 0.85).toFixed(2)}`,
    };
  });

  const Group = (group: { twinkle?: number }) => (
    <For each={stars.filter((star) => star.twinkle === group.twinkle)}>
      {(star) => <i class={styles.star} style={star.style} data-star />}
    </For>
  );

  return (
    <>
      <Group />
      <For each={TWINKLES}>
        {(seconds, i) => (
          <div class={styles.twinkles} style={{ "animation-duration": `${seconds}s` }}>
            <Group twinkle={i()} />
          </div>
        )}
      </For>
    </>
  );
}

/** Hides the stars that would sit behind text, where they read as specks of dirt. */
export function clearStars(host: HTMLElement, text: Iterable<HTMLElement>) {
  const words = Array.from(text, (element) => element.getBoundingClientRect());
  for (const star of host.querySelectorAll<HTMLElement>("[data-star]")) {
    const { left, right, top, bottom } = star.getBoundingClientRect();
    const covered = words.some(
      (word) =>
        right > word.left - 16 &&
        left < word.right + 16 &&
        bottom > word.top - 4 &&
        top < word.bottom + 4,
    );
    star.style.visibility = covered ? "hidden" : "";
  }
}
