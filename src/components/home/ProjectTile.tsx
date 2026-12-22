import { Dynamic } from "@solidjs/web";
import { type Component, For, Show } from "solid-js";
import { formatDateRange } from "../../lib/dates";
import type { Project } from "../../projects";
import { Image } from "../Image";
import { type Content, useLanguage } from "../LanguageProvider";
import { Gears } from "./Gears";
import styles from "./ProjectTile.module.css";
import { Patrol } from "./patrol/Patrol";
import { Bank } from "./sky/Bank";
import { TechIcon } from "./TechIcon";
import { Washer } from "./Washer";

export interface SceneProps {
  /** The project's logo, already sized by the scene's parent. */
  logo: Component;
}

/** Dressing for projects that have some. Any other project still gets a tile, with its logo. */
const scenes: Partial<Record<string, Component<SceneProps>>> = { nohorny: Patrol, imperium: Gears };
const stickers: Partial<Record<string, Component>> = { rteam: Washer };
const epilogues: Partial<Record<string, Content<string>>> = {
  // Says in words what the patrol above acts out.
  nohorny: {
    en: "If an image is marked as unsafe, it deletes the blocks and bans the offending player.",
    fr: "Si une image est jugée inappropriée, il supprime les blocs et bannit le joueur responsable.",
  },
};

const imageLabels = {
  en: {
    logo: (name: string) => `${name} logo`,
    screenshot: (name: string) => `Screenshot of the ${name} website`,
  },
  fr: {
    logo: (name: string) => `Logo de ${name}`,
    screenshot: (name: string) => `Capture du site web de ${name}`,
  },
};

export function ProjectTile(props: { project: Project }) {
  const { language } = useLanguage();
  const name = () => props.project.name;
  const content = () => props.project.content[language()];
  const isScreenshot = () => content().image.kind === "screenshot";
  const facts = () => {
    const { role, period } = content();
    const dates = period && formatDateRange(period, language());
    return role && dates
      ? `${role}, ${dates.charAt(0).toLowerCase()}${dates.slice(1)}`
      : role || dates;
  };
  const Picture = () => (
    <Image
      image={content().image}
      alt={imageLabels[language()][content().image.kind](content().title)}
      loading="lazy"
      fit={isScreenshot() ? "cover" : "contain"}
      position={isScreenshot() ? "left top" : "center"}
    />
  );

  return (
    <a
      class={{ [styles.tile]: true, [styles.wide]: isScreenshot(), [styles[name()] ?? ""]: true }}
      href={`/projects/${name()}?from-home=true`}
    >
      <div class={styles.face}>
        <Show when={!isScreenshot()}>
          <div class={styles.media}>
            <Dynamic component={scenes[name()] ?? PlainLogo} logo={Picture} />
            <div class={styles.separator}>
              <Bank
                id={`${name()}-back`}
                seed={11}
                speed={5}
                shape={{
                  paint: { top: "--tint-3", base: "--tint-2", edge: "--tile-edge", outline: 6.5 },
                  base: 50,
                  radius: [22, 50],
                  rhythm: [0.5, 1, 0.3, 0.75],
                  swell: 9,
                  phase: name().length,
                  period: 1100,
                }}
              />
              <Bank
                id={`${name()}-front`}
                seed={12}
                speed={9}
                shape={{
                  paint: {
                    top: "--tint-1",
                    base: "--tile-face",
                    edge: "--tile-edge",
                    light: "--tint-2",
                    outline: 6.5,
                  },
                  base: 84,
                  radius: [20, 50],
                  rhythm: [1, 0.35, 0.7, 0.2, 0.85],
                  swell: 9,
                  phase: name().length + 2,
                  period: 1100,
                  melt: "--tile-face",
                }}
              />
            </div>
          </div>
        </Show>
        <div class={styles.copy}>
          <h3>{content().title}</h3>
          <Show when={facts()}>
            <span class={styles.facts}>{facts()}</span>
          </Show>
          <p>
            {content().description} {epilogues[name()]?.[language()]}
          </p>
          <ul class={styles.tags}>
            <For each={content().tags}>
              {(tag) => (
                <li>
                  <TechIcon tag={tag} />
                  {tag}
                </li>
              )}
            </For>
          </ul>
          <Dynamic component={stickers[name()]} />
        </div>
        <Show when={isScreenshot()}>
          <figure class={styles.shot}>
            <Picture />
          </figure>
        </Show>
      </div>
    </a>
  );
}

function PlainLogo(props: SceneProps) {
  return (
    <div class={styles.plain}>
      <Dynamic component={props.logo} />
    </div>
  );
}
