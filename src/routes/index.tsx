import { For, Loading, lazy, onSettled } from "solid-js";
import { Hero } from "../components/home/Hero";
import home from "../components/home/Home.module.css";
import { HomeFooter } from "../components/home/HomeFooter";
import { HomeNav } from "../components/home/HomeNav";
import { ProjectTile } from "../components/home/ProjectTile";
import { softCloud } from "../components/home/paints";
import { addScene } from "../components/home/sky/engine";
import { useLanguage } from "../components/LanguageProvider";
import { PageMeta } from "../components/PageMeta";
import { projectsOnLanding } from "../projects";

const Activity = lazy(() => import("../components/home/Activity"), { export: "Activity" });

export default function Home() {
  const { language } = useLanguage();
  const description = {
    en: "Software developer | Belgium",
    fr: "Développeur logiciel | Belgique",
  };

  return (
    <div class={home.home}>
      <PageMeta title="Phinner" description={description[language()]} />
      <HomeNav />
      <main id="main" tabindex="-1">
        <Hero />
        <Work />
        <Loading fallback={<div class={home.pending} id="open-source" />}>
          <Activity />
        </Loading>
      </main>
      <HomeFooter />
    </div>
  );
}

function Work() {
  const { language } = useLanguage();
  const content = {
    en: { work: "Work experience", built: "Things I built", all: "See all projects" },
    fr: { work: "Mon expérience", built: "Mes projets", all: "Voir tous les projets" },
  };

  let work: HTMLDivElement | undefined;
  let clouds: HTMLDivElement | undefined;
  onSettled(() => {
    if (!work || !clouds) return;
    const lane = { box: clouds, paint: softCloud, count: 3, distant: true } as const;
    return addScene({
      host: work,
      trains: [
        {
          ...lane,
          size: [170, 270],
          speed: 7,
          start: 0.9,
          band: ({ height }) => [height * 0.02, height * 0.36],
        },
        {
          ...lane,
          size: [170, 270],
          speed: 9,
          start: 0.1,
          band: ({ height }) => [height * 0.36, height * 0.68],
        },
        {
          ...lane,
          size: [170, 250],
          speed: 6,
          start: 0.55,
          band: ({ height }) => [height * 0.68, height * 0.97],
        },
      ],
    });
  });

  return (
    <div class={home.work} ref={work}>
      <div class={home.clouds} ref={clouds} aria-hidden="true" />
      <div class={home.wrap}>
        <section id="work">
          <h2>{content[language()].work}</h2>
          <div class={home.stack}>
            <For each={projectsOnLanding("work")}>
              {(project) => <ProjectTile project={project} />}
            </For>
          </div>
        </section>
        <section id="projects">
          <h2>{content[language()].built}</h2>
          <div class={home.pair}>
            <For each={projectsOnLanding("built")}>
              {(project) => <ProjectTile project={project} />}
            </For>
          </div>
          <a class={home.more} href="/projects">
            {content[language()].all}
          </a>
        </section>
      </div>
    </div>
  );
}
