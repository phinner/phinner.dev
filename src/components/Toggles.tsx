import { MoonIcon, SunIcon } from "./Icon";
import { useLanguage } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";
import styles from "./Toggles.module.css";

/** Language and theme switches, shared by every header. */
export function Toggles() {
  const { language, changeLanguage } = useLanguage();
  const { theme, ready, toggleTheme } = useTheme();
  const content = {
    en: { light: "Switch to light mode", dark: "Switch to dark mode" },
    fr: { light: "Passer au thème clair", dark: "Passer au thème sombre" },
  };

  return (
    <div class={styles.toggles}>
      <button
        class={`${styles.toggle} ${styles.lang}`}
        type="button"
        disabled={!ready()}
        onClick={() => changeLanguage(language() === "en" ? "fr" : "en")}
        aria-label={language() === "en" ? "Passer en français" : "Switch to English"}
      >
        <span class={{ [styles.on]: language() === "en" }} lang="en">
          EN
        </span>
        <span class={styles.sep}>/</span>
        <span class={{ [styles.on]: language() === "fr" }} lang="fr">
          FR
        </span>
      </button>
      <button
        class={`${styles.toggle} ${styles.theme}`}
        type="button"
        disabled={!ready()}
        aria-label={theme() === "light" ? content[language()].dark : content[language()].light}
        onClick={toggleTheme}
      >
        <SunIcon class={styles.sun} />
        <MoonIcon class={styles.moon} />
      </button>
    </div>
  );
}
