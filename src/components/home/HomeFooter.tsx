import { Contact } from "../Contact";
import { BackToTop, Colophon } from "../Footer";
import { type Content, useLanguage } from "../LanguageProvider";
import home from "./Home.module.css";
import { blow } from "./sky/engine";

export function HomeFooter() {
  const { language } = useLanguage();
  const invite = {
    en: "Feel free to reach out!",
    fr: "N'hésitez pas à me contacter\u00a0!",
  } satisfies Content;

  return (
    <footer class={`${home.ground} ${home.reach}`}>
      <div class={home.wrap}>
        <div class={home.invite}>
          <h2>{invite[language()]}</h2>
          <div class={home.actions}>
            <Contact name="call" />
            <Contact name="mail" />
          </div>
        </div>
        <div class={home.last}>
          <Colophon />
          <BackToTop onLeave={() => blow(1500)} />
        </div>
      </div>
    </footer>
  );
}
