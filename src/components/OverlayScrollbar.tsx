import { onSettled } from "solid-js";
import styles from "./OverlayScrollbar.module.css";

const IDLE_MS = 900;
const MIN_THUMB = 40;

/**
 * Stands in for the page's scrollbar on mouse-driven screens, where the native one
 * takes room from the layout. Scrolling itself stays native; touch screens keep
 * their own overlay bar.
 */
export function OverlayScrollbar() {
  let track: HTMLDivElement | undefined;
  let thumb: HTMLDivElement | undefined;

  onSettled(() => {
    if (!track || !thumb) return;
    const bar = track;
    const handle = thumb;
    const page = document.documentElement;
    let idle: ReturnType<typeof setTimeout> | undefined;
    /** Distance between the pointer and the top of the thumb while dragging. */
    let grip: number | undefined;
    let size = 0;

    const hideLater = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (grip === undefined && !bar.matches(":hover")) delete bar.dataset.visible;
      }, IDLE_MS);
    };
    const show = () => {
      bar.dataset.visible = "";
      hideLater();
    };
    const range = () => page.scrollHeight - window.innerHeight;
    const update = () => {
      const travel = range();
      bar.hidden = travel <= 1;
      if (bar.hidden) return;
      size = Math.max(MIN_THUMB, (window.innerHeight / page.scrollHeight) * bar.clientHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / travel));
      handle.style.height = `${size}px`;
      handle.style.transform = `translateY(${progress * (bar.clientHeight - size)}px)`;
    };
    const scroll = () => {
      update();
      show();
    };
    const dragTo = (y: number) => {
      const progress =
        (y - bar.getBoundingClientRect().top - (grip ?? 0)) / (bar.clientHeight - size);
      window.scrollTo({ top: progress * range(), behavior: "instant" });
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const rect = handle.getBoundingClientRect();
      const onThumb = event.clientY >= rect.top && event.clientY <= rect.bottom;
      grip = onThumb ? event.clientY - rect.top : size / 2;
      bar.setPointerCapture(event.pointerId);
      bar.dataset.dragging = "";
      if (!onThumb) dragTo(event.clientY);
      show();
    };
    const move = (event: PointerEvent) => {
      if (grip === undefined) show();
      else dragTo(event.clientY);
    };
    const release = () => {
      grip = undefined;
      delete bar.dataset.dragging;
      hideLater();
    };

    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", update);
    bar.addEventListener("pointerdown", down);
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerleave", hideLater);
    bar.addEventListener("lostpointercapture", release);
    update();
    return () => {
      clearTimeout(idle);
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", update);
      bar.removeEventListener("pointerdown", down);
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerleave", hideLater);
      bar.removeEventListener("lostpointercapture", release);
    };
  });

  return (
    <div ref={track} class={styles.track} aria-hidden="true" hidden>
      <div ref={thumb} class={styles.thumb} />
    </div>
  );
}
