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
