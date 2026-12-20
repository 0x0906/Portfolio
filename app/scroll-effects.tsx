"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "./motion";

const targets = [
  "#work-title", ".tv", ".project-copy", ".bio", ".computer", ".skills dl > div",
  ".timeline h3", ".record", ".credentials h3", ".certificates li", ".quote-inner", ".email",
].join(", ");

export default function ScrollEffects() {
  const { enabled } = useMotion();
  const seen = useRef(new WeakSet<Element>());

  useEffect(() => {
    const work = document.getElementById("work");
    if (!work) return;

    let previousY = window.scrollY;
    const alignProjects = () => {
      const distance = window.scrollY - previousY;
      previousY = window.scrollY;
      const { top, height } = work.getBoundingClientRect();
      const gap = Math.abs(top);

      // Only settle when approaching a single-screen project. Let users scroll
      // away freely and read expanded details at any position.
      if (gap < 1 || gap > innerHeight * .2 || gap >= Math.abs(top + distance)) return;
      if (height > innerHeight + 1 || work.querySelector("details[open]")) return;
      work.scrollIntoView({ block: "start", behavior: enabled ? "smooth" : "instant" });
    };
    document.addEventListener("scrollend", alignProjects);
    return () => document.removeEventListener("scrollend", alignProjects);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || seen.current.has(target)) continue;
        // Stop observing before the entrance transform changes the bounds.
        observer.unobserve(target);
        seen.current.add(target);
        target.classList.add(target.matches(".certificates li") ? "ticket-in" : "arrived");
      }
    }, { rootMargin: "0px 0px 16px" });

    const elements = document.querySelectorAll(targets);
    for (const element of elements) {
      // Leave already visible content in place on refresh or resume.
      if (element.getBoundingClientRect().top < window.innerHeight) seen.current.add(element);
      if (!seen.current.has(element)) observer.observe(element);
    }
    return () => {
      observer.disconnect();
      elements.forEach(element => element.classList.remove("arrived", "ticket-in"));
    };
  }, [enabled]);

  return null;
}
