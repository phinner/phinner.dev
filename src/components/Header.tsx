import { useLocation } from "@solidjs/router";
import shared from "../styles/shared.module.css";
import styles from "./Header.module.css";
import { useLanguage } from "./LanguageProvider";
import { Toggles } from "./Toggles";

export function Header() {
  const { language } = useLanguage();
  const location = useLocation();
  const content = {
    en: {
      home: "Home",
      projects: "Projects",
      nav: "Primary navigation",
    },
    fr: {
      home: "Accueil",
      projects: "Projets",
      nav: "Navigation principale",
    },
  };

  return (
    <nav class={styles.topbar} aria-label={content[language()].nav}>
      <div class={`${shared.wrap} ${styles.wrap}`}>
        <a
          class={styles.navLink}
          href="/"
          aria-current={location.pathname === "/" ? "page" : undefined}
        >
          {content[language()].home}
        </a>
        <a
          class={styles.navLink}
          href="/projects"
          aria-current={location.pathname.startsWith("/projects") ? "page" : undefined}
        >
          {content[language()].projects}
        </a>
        <Toggles />
      </div>
    </nav>
  );
}
