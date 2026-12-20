import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects } from "./portfolio";

function Channel({ name, demo, selected, loadCapture }: {
  name: string; demo: string; selected: boolean; loadCapture: boolean;
}) {
  const [ready, setReady] = useState(false);

  return (
    <span className="tv-picture" aria-hidden={!selected}>
      <Image
        src={"/" + name.toLowerCase() + "-preview.svg"}
        width={1200} height={750} unoptimized loading="eager"
        alt={ready ? "" : name + " website mockup"}
      />
      {loadCapture && <Image
        className={ready ? "capture ready" : "capture"}
        src={"https://image.thum.io/get/noanimate/width/1200/crop/750/" + demo}
        width={1200} height={750} unoptimized loading="lazy" fetchPriority="low"
        referrerPolicy="no-referrer"
        alt={ready ? name + " homepage" : ""}
        onLoad={event => setReady(event.currentTarget.naturalWidth > 0)}
        onError={() => setReady(false)}
      />}
    </span>
  );
}

export default function ProjectPreview({ active, hasSwitched }: { active: number; hasSwitched: boolean }) {
  const project = projects[active];
  const screen = useRef<HTMLAnchorElement>(null);
  const [loadCapture, setLoadCapture] = useState(false);

  useEffect(() => {
    // Keep local previews available instantly, even offline or on a metered connection.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setLoadCapture(true);
    }, { rootMargin: "120px" });
    observer.observe(screen.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <a ref={screen} className="preview" href={project.demo} target="_blank" rel="noreferrer"
      aria-label={"Open " + project.name + " in a new tab"}>
      {projects.map((item, i) => (
        <Channel key={item.demo} name={item.name} demo={item.demo} selected={active === i} loadCapture={loadCapture} />
      ))}
      {hasSwitched && (
        <span className="tuning" key={active} aria-hidden="true">
          <span>CH {String(active + 1).padStart(2, "0")}</span>
        </span>
      )}
    </a>
  );
}
