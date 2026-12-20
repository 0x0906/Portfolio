"use client";

import { useState } from "react";
import { Arrow } from "./art";
import { projects } from "./portfolio";
import ProjectPreview from "./project-preview";

export default function Projects() {
  const [active, setActive] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);
  const project = projects[active];

  function switchChannel(step: number) {
    setHasSwitched(true);
    setActive((current) => (current + step + projects.length) % projects.length);
  }

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title">Projects</h2>
        <article id="project" aria-labelledby="project-title">
          <div className="tv">
            <div className="screen">
              <ProjectPreview active={active} hasSwitched={hasSwitched} />
            </div>
            <div className="controls" role="group" aria-label="Project channels"
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                switchChannel(event.key === "ArrowLeft" ? -1 : 1);
              }}>
              <span className="speaker" aria-hidden="true" />
              <span className="channel" aria-live="polite" aria-atomic="true"><span className="sr-only">{project.name}, </span>CH {String(active + 1).padStart(2, "0")}</span>
              <button type="button" aria-label="Previous project" onClick={() => switchChannel(-1)}>
                <Arrow className="previous" />
              </button>
              <button type="button" aria-label="Next project" onClick={() => switchChannel(1)}>
                <Arrow className="next" />
              </button>
            </div>
          </div>
          <div className="project-copy">
            <h3 id="project-title">{project.name}</h3>
            <p>{project.description}</p>
            <div className="project-links">
              <a href={project.demo} target="_blank" rel="noreferrer">View site <Arrow /></a>
              <a href={project.source} target="_blank" rel="noreferrer">GitHub <Arrow /></a>
            </div>
            <details key={project.name}>
              <summary>How I built it</summary>
              <ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
              <p>{project.tools.join(", ")}</p>
            </details>
          </div>
        </article>
      </div>
    </section>
  );
}
