"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useMotion } from "./motion";

const targets = [
  "#work-title", ".tv", ".project-copy", ".bio", ".computer", ".skills dl > div",
  ".timeline h3", ".record", ".credentials h3", ".certificates li", ".quote-inner", ".email",
].join(", ");

export default function ScrollEffects() {
  const { enabled } = useMotion();
  const seen = useRef(new WeakSet<Element>());
  const entered = useRef(false);

  useLayoutEffect(() => {
    if (!enabled || entered.current) return;
    entered.current = true;
    if (window.scrollY !== 0) return;
    const hero = document.querySelector(".masthead")!;
    hero.classList.add("enter-hero");
    return () => hero.classList.remove("enter-hero");
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !("IntersectionObserver" in window)) return;
    const computer = document.querySelector(".computer")!;

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (target === computer) target.toggleAttribute("data-visible", isIntersecting);
        if (!isIntersecting || seen.current.has(target)) continue;
        // Stop observing before the entrance transform changes the bounds.
        if (target !== computer) observer.unobserve(target);
        seen.current.add(target);
        target.classList.add(target.matches(".certificates li") ? "ticket-in" : "arrived");
      }
    }, { rootMargin: "0px 0px 64px" });

    const elements = document.querySelectorAll(targets);
    for (const element of elements) {
      // Leave already visible content in place on refresh or resume.
      if (element.getBoundingClientRect().top < window.innerHeight) seen.current.add(element);
      if (element === computer || !seen.current.has(element)) observer.observe(element);
    }
    return () => {
      observer.disconnect();
      computer.removeAttribute("data-visible");
      elements.forEach(element => element.classList.remove("arrived", "ticket-in"));
    };
  }, [enabled]);

  return null;
}
