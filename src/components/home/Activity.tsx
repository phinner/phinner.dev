import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { dateContent } from "../../lib/dates";
import type { Calendar } from "../../lib/github";
import { githubActivity } from "../../lib/queries";
import { GitPullRequestIcon } from "../Icon";
import { useLanguage } from "../LanguageProvider";
import styles from "./Activity.module.css";
import home from "./Home.module.css";
import { frontBank, horizonBank, midCloud } from "./paints";
import { Bank } from "./sky/Bank";
import { addScene } from "./sky/engine";
import { clearStars, Stars } from "./sky/Stars";

interface Week {
  start: string;
  count: number;
  /** Relative to the busiest week. Square root, or one wild week flattens all the others. */
  height: number;
}

function weeksOf(calendar: Calendar): Week[] {
  const weeks = calendar.weeks.map(({ contributionDays }) => ({
    start: contributionDays[0].date,
    count: contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
  }));
  const busiest = Math.max(1, ...weeks.map((week) => week.count));
  return weeks.map((week) => ({ ...week, height: Math.sqrt(week.count / busiest) }));
}

const shade = (height: number) => (height < 0.25 ? 1 : height < 0.45 ? 2 : height < 0.7 ? 3 : 4);

/** Weeks between two month labels, by default and on narrow screens. */
const LABEL_GAP = 4;
const SPARSE_LABEL_GAP = 9;

export function Activity() {
  const { language } = useLanguage();
  const content = {
    en: {
      title: (count: string) => `${count} contributions in the last year`,
      fallbackTitle: "Open source",
      skyline: "GitHub contributions per week over the last year, drawn as a skyline",
      legend: "Each tower is one week.",
      hover: "Hover one to see it.",
      tap: "Tap one to see it.",
      week: (count: number, date: string) =>
        `${count.toLocaleString("en")} ${count === 1 ? "contribution" : "contributions"} in the week of ${date}`,
      unavailable: "The graph is unavailable right now. You can still view my activity on",
      pullRequests: "Recent pull requests",
    },
    fr: {
      title: (count: string) => `${count} contributions sur les 12\u00a0derniers mois`,
      fallbackTitle: "Open source",
      skyline: "Contributions GitHub par semaine sur les 12 derniers mois, dessinées en immeubles",
      legend: "Chaque tour représente une semaine.",
      hover: "Survolez-en une pour la voir.",
      tap: "Touchez-en une pour la voir.",
      week: (count: number, date: string) =>
        `${count.toLocaleString("fr")} ${count > 1 ? "contributions" : "contribution"} la semaine du ${date}`,
      unavailable: "Le graphique est indisponible pour le moment. Mon activité reste visible sur",
      pullRequests: "Pull requests récentes",
    },
  };

  const activity = createMemo(() => githubActivity());
  const weeks = createMemo(() => {
    const calendar = activity()?.calendar;
    return calendar ? weeksOf(calendar) : [];
  });
  const months = createMemo(() => {
    let lastMonth = "";
    let lastWeek = -LABEL_GAP;
    let lastSparse = -SPARSE_LABEL_GAP;
    return weeks().flatMap(({ start }, index) => {
      const month = dateContent[language()].months[new Date(start).getUTCMonth()];
      if (month === lastMonth || index - lastWeek < LABEL_GAP || index > weeks().length - 3)
        return [];
      lastMonth = month;
      lastWeek = index;
      const sparse = index - lastSparse >= SPARSE_LABEL_GAP;
      if (sparse) lastSparse = index;
      return [{ month, index, sparse }];
    });
  });
  const total = () => (activity()?.calendar.totalContributions ?? 0).toLocaleString(language());

  const [selected, setSelected] = createSignal<Week>();
  const format = createMemo(
    () => new Intl.DateTimeFormat(language(), { dateStyle: "long", timeZone: "UTC" }),
  );

  const describe = (week: Week) =>
    content[language()].week(week.count, format().format(new Date(week.start)));

  let city: HTMLElement | undefined;
  let stars: HTMLDivElement | undefined;
  let far: HTMLDivElement | undefined;
  let near: HTMLDivElement | undefined;
  let street: HTMLDivElement | undefined;
  onSettled(() => {
    if (!city || !stars || !far || !near || !street) return;
    const [host, starField, ground] = [city, stars, street];
    return addScene({
      host,
      onMeasure: () => clearStars(starField, host.querySelectorAll("[data-clear-sky]")),
      trains: [
        {
          box: far,
          count: 2,
          size: [80, 140],
          speed: 6,
          start: 0.72,
          distant: true,
          band: ({ height }) => [height * 0.1, height * 0.33],
        },
        {
          box: far,
          count: 2,
          size: [70, 120],
          speed: 8,
          start: 0.4,
          distant: true,
          band: ({ height }) => [height * 0.34, height * 0.56],
        },
        {
          box: near,
          paint: midCloud,
          count: 3,
          size: [55, 120],
          speed: 12,
          start: 0.66,
          turn: 3,
          band: ({ at }) => {
            const [top, bottom] = at(ground);
            return [top - (bottom - top) * 0.08, top + (bottom - top) * 0.5];
          },
        },
      ],
    });
  });

  return (
    <>
      <section class={styles.city} id="open-source" ref={city}>
        <div class={styles.stars} ref={stars} aria-hidden="true">
          <Stars count={60} seed={52} />
        </div>
        <div class={`${home.clouds} ${home.far} ${styles.behind}`} ref={far} aria-hidden="true" />
        <div class={styles.horizon}>
          <Bank
            id="horizon"
            seed={5}
            speed={8}
            shape={{
              paint: horizonBank,
              base: 46,
              radius: [18, 50],
              rhythm: [1, 0.5, 0.8, 0.35, 0.65],
              swell: 14,
              phase: 1,
            }}
          />
        </div>
        <div class={`${home.clouds} ${styles.behind}`} ref={near} aria-hidden="true" />
        <div class={styles.ceiling}>
          <Bank
            id="ceiling"
            seed={6}
            speed={14}
            shape={{
              paint: frontBank,
              base: 84,
              radius: [16, 46],
              rhythm: [0.8, 0.4, 1, 0.6, 0.35],
              swell: 9,
              phase: 1.2,
              melt: "--cloudland",
            }}
          />
        </div>
        <div class={home.wrap}>
          <h2 data-clear-sky>
            {weeks().length
              ? content[language()].title(total())
              : content[language()].fallbackTitle}
          </h2>
          <p class={styles.legend} data-clear-sky>
            <Show
              when={weeks().length}
              fallback={
                <>
                  {content[language()].unavailable}{" "}
                  <a href="https://github.com/phinner" target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                  .
                </>
              }
            >
              <Show
                when={selected()}
                fallback={
                  <>
                    {content[language()].legend}{" "}
                    <span class={styles.hover}>{content[language()].hover}</span>
                    <span class={styles.tap}>{content[language()].tap}</span>
                  </>
                }
              >
                {(week) => describe(week())}
              </Show>
            </Show>
          </p>
          <div ref={street}>
            <Show when={weeks().length} fallback={<div class={styles.empty} />}>
              <section
                class={styles.towers}
                style={{ "--weeks": weeks().length }}
                aria-label={content[language()].skyline}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") setSelected(undefined);
                }}
              >
                <For each={weeks()}>
                  {(week) => (
                    <div
                      class={{ [styles.tower]: true, [styles.selected]: selected() === week }}
                      role="img"
                      aria-label={describe(week)}
                      onPointerEnter={() => setSelected(week)}
                    >
                      <i
                        style={`height:${Math.max(2, week.height * 100).toFixed(1)}%;--shade:var(--tower-${shade(week.height)})`}
                      />
                    </div>
                  )}
                </For>
              </section>
            </Show>
          </div>
        </div>
      </section>
      <div class={`${home.ground} ${styles.street}`}>
        <div class={home.wrap}>
          <div class={styles.months} style={{ "--weeks": weeks().length }} aria-hidden="true">
            <For each={months()}>
              {({ month, index, sparse }) => (
                <span
                  data-dense={sparse ? undefined : ""}
                  style={`grid-column:${index + 1} / span 3`}
                >
                  {month}
                </span>
              )}
            </For>
          </div>
          <Show when={activity()?.pullRequests.length}>
            <section aria-label={content[language()].pullRequests}>
              <For each={activity()?.pullRequests}>
                {(pr) => (
                  <a
                    class={styles.pr}
                    href={pr.url}
                    data-state={pr.state}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GitPullRequestIcon class={styles.prIcon} />
                    <span class={styles.prTitle}>{pr.title}</span>
                    <span class={styles.prMeta}>
                      {pr.repository.nameWithOwner} #{pr.number}
                    </span>
                  </a>
                )}
              </For>
            </section>
          </Show>
        </div>
      </div>
    </>
  );
}
