import { For, onSettled } from "solid-js";
import { Contact, DiscordContact } from "../Contact";
import { type Content, useLanguage } from "../LanguageProvider";
import { LogoMark } from "../LogoMark";
import { LOGO_CLIP_PATH } from "../logo.paths";
import styles from "./Hero.module.css";
import home from "./Home.module.css";
import { backBank, frontBank, midBank, midCloud, nearCloud } from "./paints";
import { Bank } from "./sky/Bank";
import { addScene, type Band, blow, setFanHovered } from "./sky/engine";
import { clearStars, Stars } from "./sky/Stars";

const GUSTS = [0, 1, 2, 3, 4, 5, 6];

export function Hero() {
  const { language } = useLanguage();
  const spin = { en: "Spin the logo", fr: "Faire tourner le logo" } satisfies Content;
  let sky: HTMLDivElement | undefined;
  let stars: HTMLDivElement | undefined;
  let behind: HTMLDivElement | undefined;
  let far: HTMLDivElement | undefined;
  let front: HTMLDivElement | undefined;
  let gusts: HTMLDivElement | undefined;
  let name: HTMLHeadingElement | undefined;
  let intro: HTMLDivElement | undefined;
  let fan: HTMLButtonElement | undefined;

  onSettled(() => {
    const swirl = fan?.querySelector<SVGPathElement>(`.${styles.swirl}`);
    if (!sky || !stars || !behind || !far || !front || !gusts || !name || !intro || !swirl) return;
    const [host, starField, wordmark, copy] = [sky, stars, name, intro];
    const farBand =
      (lane: number) =>
      ({ height }: { height: number }): Band => [
        height * (0.08 + lane * 0.25),
        height * (0.31 + lane * 0.25),
      ];
    // The name's own clouds may cover its feet, never enough of it to hide a letter.
    const nameBand = (at: (element: HTMLElement) => Band, scale: number): Band => {
      const [top, bottom] = at(wordmark);
      const floor = at(copy)[0] - 12;
      return [Math.min(top + (bottom - top) * 0.44, floor - 128 * scale), floor];
    };

    return addScene({
      host,
      anchors: [wordmark, copy],
      fan: { swirl, gusts: [...gusts.children] as HTMLElement[] },
      onMeasure: () => {
        clearStars(starField, document.querySelectorAll<HTMLElement>("[data-clear-sky]"));
      },
      trains: [
        {
          box: far,
          count: 2,
          size: [60, 115],
          speed: 3.2,
          start: 0.5,
          distant: true,
          band: farBand(0),
        },
        {
          box: far,
          count: 3,
          size: [75, 150],
          speed: 4.4,
          start: 0.86,
          distant: true,
          band: farBand(1),
        },
        {
          box: far,
          count: 2,
          size: [65, 130],
          speed: 3.8,
          start: 0.62,
          distant: true,
          band: farBand(2),
        },
        {
          box: behind,
          paint: midCloud,
          count: 3,
          size: [56, 118],
          speed: 8,
          start: 0.14,
          turn: 2,
          band: ({ at, scale }) => [70 * scale + 20, nameBand(at, scale)[0] - 14],
        },
        {
          box: front,
          paint: nearCloud,
          count: 3,
          size: [44, 128],
          speed: 19,
          start: 0.33,
          turn: 0,
          band: ({ at, scale }) => nameBand(at, scale),
        },
      ],
    });
  });

  return (
    <div class={styles.sky} ref={sky}>
      <div class={styles.stars} ref={stars} aria-hidden="true">
        <Stars count={90} seed={2026} />
      </div>
      <div class={`${home.clouds} ${home.far} ${styles.behind}`} ref={far} aria-hidden="true" />
      <div class={`${home.clouds} ${styles.behind}`} ref={behind} aria-hidden="true" />
      <div class={styles.gusts} ref={gusts} aria-hidden="true">
        <For each={GUSTS}>{() => <i />}</For>
      </div>
      <div class={`${home.clouds} ${styles.front}`} ref={front} aria-hidden="true" />
      <div class={`${home.wrap} ${styles.title}`}>
        <h1 class={styles.name} ref={name}>
          Phinner
        </h1>
        <button
          class={styles.fan}
          ref={fan}
          type="button"
          aria-label={spin[language()]}
          onClick={() => blow(720)}
          onPointerEnter={(event) => setFanHovered(event.pointerType === "mouse")}
          onPointerLeave={() => setFanHovered(false)}
        >
          <svg class={styles.halo} viewBox=".1 .07 .8 .86" aria-hidden="true">
            <path d={LOGO_CLIP_PATH} stroke-width=".34" opacity=".03" />
            <path d={LOGO_CLIP_PATH} stroke-width=".16" opacity=".05" />
          </svg>
          <LogoMark
            viewBox=".1 .07 .8 .86"
            aria-hidden="true"
            innerClass={styles.inner}
            swirlClass={styles.swirl}
          />
        </button>
      </div>
      <div class={`${home.wrap} ${styles.intro}`} ref={intro}>
        <Introduction />
        <div class={styles.contacts}>
          <Contact name="call" class={styles.primary} />
          <Contact name="mail" compact />
          <Contact name="github" compact />
          <Contact name="twitter" compact />
          <DiscordContact compact />
        </div>
      </div>
      <div class={styles.bank}>
        <Bank
          id="hero-back"
          seed={1}
          speed={4}
          shape={{
            paint: backBank,
            base: 34,
            radius: [16, 46],
            rhythm: [0.7, 1, 0.35, 0.6],
            swell: 9,
            phase: 0.4,
          }}
        />
        <Bank
          id="hero-mid"
          seed={2}
          speed={8}
          shape={{
            paint: midBank,
            base: 70,
            radius: [14, 42],
            rhythm: [0.45, 0.9, 0.6, 1, 0.3, 0.7, 0.5],
            swell: 10,
            phase: 2.6,
          }}
        />
        <Bank
          id="hero-front"
          seed={3}
          speed={14}
          shape={{
            paint: frontBank,
            base: 104,
            radius: [16, 50],
            rhythm: [1, 0.5, 0.75, 0.3, 0.9, 0.6],
            swell: 11,
            phase: 4.4,
            melt: "--cloudland",
          }}
        />
      </div>
    </div>
  );
}

function Introduction() {
  const { language } = useLanguage();
  const content = {
    get en() {
      return (
        <>
          👋 Hi there, I'm a software developer based in Belgium&nbsp;🇧🇪. I build game server
          tooling and web apps.{" "}
          <strong>I am also looking for job opportunities. Feel free to reach out!</strong>
        </>
      );
    },
    get fr() {
      return (
        <>
          👋 Salutations, je suis développeur logiciel en Belgique&nbsp;🇧🇪.{" "}
          <strong>
            Je suis disponible pour vous accompagner dans vos projets informatiques. Besoin de
            conseils, d'un site web ou d'une application interne pour votre entreprise&nbsp;?
            Envoyez-moi un message&nbsp;!
          </strong>
        </>
      );
    },
  } satisfies Content;

  return (
    <p class={styles.copy} data-clear-sky>
      {content[language()]}
    </p>
  );
}
