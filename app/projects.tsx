"use client";

import { useEffect, useState } from "react";
import { Arrow } from "./art";
import { useMotion } from "./motion";
import { projects } from "./portfolio";
import ProjectPreview from "./project-preview";

export default function Projects() {
  const { enabled } = useMotion();
  const [active, setActive] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);
  const project = projects[active];

  useEffect(() => {
    if (!enabled) setHasSwitched(false);
  }, [enabled]);

  function switchChannel(step: number) {
    setHasSwitched(enabled);
    setActive((current) => (current + step + projects.length) % projects.length);
  }

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title">Projects</h2>
        <div id="project">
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
            {projects.map((item, index) => (
              <article key={item.name} aria-labelledby={`project-title-${index}`} hidden={active !== index}>
                <h3 id={`project-title-${index}`}>{item.name}</h3>
                <p>{item.description}</p>
                <div className="project-links">
                  <a href={item.demo} target="_blank" rel="noreferrer" aria-label={`View site for ${item.name}`}>View site <Arrow /></a>
                  <a href={item.source} target="_blank" rel="noreferrer" aria-label={`GitHub repository for ${item.name}`}>GitHub <Arrow /></a>
                </div>
                <details key={active === index ? "current" : "inactive"}>
                  <summary>How I built it</summary>
                  <ul>{item.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
                  <p>{item.tools.join(", ")}</p>
                </details>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
