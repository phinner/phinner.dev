import { useLanguage } from "../LanguageProvider";
import { Toggles } from "../Toggles";
import home from "./Home.module.css";
import styles from "./HomeNav.module.css";

export function HomeNav() {
  const { language } = useLanguage();
  const content = {
    en: { nav: "Primary navigation", work: "Work", projects: "Projects", oss: "Open source" },
    fr: {
      nav: "Navigation principale",
      work: "Expérience",
      projects: "Projets",
      oss: "Open source",
    },
  };

  return (
    <header class={styles.header}>
      <nav class={`${home.wrap} ${styles.nav}`} aria-label={content[language()].nav}>
        <a class={styles.link} href="#work" data-clear-sky>
          {content[language()].work}
        </a>
        <a class={styles.link} href="#projects" data-clear-sky>
          {content[language()].projects}
        </a>
        <a class={`${styles.link} ${styles.oss}`} href="#open-source" data-clear-sky>
          {content[language()].oss}
        </a>
        <div class={styles.toggles} data-clear-sky>
          <Toggles />
        </div>
      </nav>
    </header>
  );
}
