import { createSignal, onSettled, Show } from "solid-js";
import shared from "../styles/shared.module.css";
import { Contact, DiscordContact } from "./Contact";
import styles from "./Footer.module.css";
import { ArrowUpIcon, GitCommitIcon } from "./Icon";
import { useLanguage } from "./LanguageProvider";

export function Footer() {
  const [scrollable, setScrollable] = createSignal(false);
  onSettled(() => {
    const update = () =>
      setScrollable(document.documentElement.scrollHeight > window.innerHeight + 1);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  });

  return (
    <footer class={styles.footer}>
      <div class={`${shared.wrap} ${styles.wrap}`}>
        <Colophon />
        <div class={styles.footActions}>
          <Contact name="call" compact />
          <Contact name="mail" compact />
          <Contact name="github" compact />
          <Contact name="twitter" compact />
          <DiscordContact compact />
          <BackToTop hidden={!scrollable()} />
        </div>
      </div>
    </footer>
  );
}

export function Colophon() {
  const { language } = useLanguage();
  const commit = { en: "View commit", fr: "Voir le commit" };

  return (
    <span class={styles.meta}>
      <span>© {new Date().getFullYear()} Phinner</span>
      <Show when={__COMMIT_SHA__}>
        <span aria-hidden="true">/</span>
        <a
          class={styles.version}
          href={`https://github.com/phinner/phinner.dev/commit/${__COMMIT_SHA__}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${commit[language()]} ${__COMMIT_SHA__.slice(0, 7)}`}
        >
          <GitCommitIcon />
          {__COMMIT_SHA__.slice(0, 7)}
        </a>
      </Show>
    </span>
  );
}

export function BackToTop(props: { hidden?: boolean; onLeave?: () => void }) {
  const { language } = useLanguage();
  const label = { en: "Back to top", fr: "Retour en haut" };

  return (
    <button
      hidden={props.hidden}
      class={shared.btn}
      type="button"
      onClick={() => {
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" });
        props.onLeave?.();
      }}
    >
      <span class={shared.face}>
        {label[language()]} <ArrowUpIcon />
      </span>
    </button>
  );
}
