"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "./motion";
import HolidayHat from "./holiday-hat";

const replies = [
  { text: "Hey! That tickles!", gesture: "twitch" },
  { text: "Shh! The cat’s upstairs.", gesture: "peek" },
  { text: "You owe me cheese.", gesture: "cheese" },
  { text: "I’m on my squeak break.", gesture: "rest" },
  { text: "Who clicks a mouse?!", gesture: "shake" },
  { text: "Fine. We’re friends now.", gesture: "wave" },
];

export default function FooterPeekaboo() {
  const button = useRef<HTMLButtonElement>(null);
  const [reply, setReply] = useState<typeof replies[number] | null>(null);
  const [dipping, setDipping] = useState(false);
  const reaction = useRef<Animation | null>(null);
  const next = useRef(0);
  const { enabled } = useMotion();

  useEffect(() => {
    if (!enabled) return;
    const mouse = button.current!;
    const footer = mouse.closest("footer")!;
    let frame = 0;
    let x = 0;
    let y = 0;

    function look() {
      frame = 0;
      // Measure the stationary hit area so ducking can't retrigger itself.
      const box = mouse.getBoundingClientRect();
      const dx = x - box.left - box.width / 2;
      const dy = y - box.top - box.height * .65;
      const distance = Math.hypot(dx, dy);
      const scale = Math.max(box.width * .45, distance);
      const threshold = mouse.hasAttribute("data-shy") ? .59 : .49;
      mouse.style.setProperty("--lean", Math.round(16 * dx / scale) + "%");
      mouse.style.setProperty("--look-x", (dx / scale).toFixed(2) + "px");
      mouse.style.setProperty("--look-y", (dy / scale).toFixed(2) + "px");
      mouse.toggleAttribute("data-shy", distance < box.width * threshold);
    }

    function follow(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(look);
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      mouse.removeAttribute("data-shy");
      mouse.style.removeProperty("--lean");
      mouse.style.removeProperty("--look-x");
      mouse.style.removeProperty("--look-y");
    }

    footer.addEventListener("pointermove", follow);
    footer.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      reset();
      reaction.current?.cancel();
      reaction.current = null;
      setDipping(false);
      footer.removeEventListener("pointermove", follow);
      footer.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, [enabled]);

  useEffect(() => {
    if (!reply) return;
    const timer = setTimeout(() => setReply(null), 2800);
    return () => clearTimeout(timer);
  }, [reply]);

  function respond() {
    const line = replies[next.current];
    next.current = (next.current + 1) % replies.length;
    const head = button.current?.querySelector("span");
    if (!head || !enabled) {
      setReply(line);
      return;
    }

    // Start from the current pose, even if another tap interrupts the dip.
    const start = getComputedStyle(head).translate;
    reaction.current?.cancel();
    setReply(null);
    setDipping(true);
    const motion = head.animate([
      { translate: start },
      { translate: "0 78%", offset: .38 },
      { translate: "var(--lean, 0%) 0" },
    ], { duration: 280, easing: "ease-in-out", fill: "forwards" });
    reaction.current = motion;
    motion.onfinish = () => {
      if (reaction.current !== motion) return;
      reaction.current = null;
      setDipping(false);
      motion.cancel();
      setReply(line);
    };
  }

  return (
    <>
      <button className="footer-mouse" ref={button} type="button" aria-label="Play peekaboo with the mouse"
        data-speaking={!!reply || dipping} data-gesture={reply?.gesture} onClick={respond}>
        <span>
          <svg viewBox="0 -5 44 31" fill="var(--ink)" shapeRendering="crispEdges" aria-hidden="true">
            {[false, true].map(right => (
              <g key={String(right)} transform={right ? "translate(44 0) scale(-1 1)" : undefined}>
                <g className="mouse-ear">
                  <path d="M4 5h2V3h2V1h8v2h2v2h2v9h-3v2H8v-2H6v-2H4z"/>
                  <path fill="#a9b7b1" d="M6 6h2V4h2V3h5v2h2v2h1v6H8v-2H6z"/>
                  <path fill="#ffac96" d="M8 7h2V5h5v2h1v5H9v-2H8z"/>
                </g>
              </g>
            ))}
            <path d="M8 26V14h2v-3h3V9h3V7h12v2h3v2h3v3h2v12z"/>
            <path fill="#a9b7b1" d="M10 26V15h2v-3h3v-2h3V9h8v1h3v2h3v3h2v11z"/>
            <path fill="var(--paper)" d="M12 26v-4h5v-2h10v2h5v4zM13 15h1v-1h5v1h1v5h-7zM24 15h1v-1h5v1h1v5h-7z"/>
            <HolidayHat transform="translate(22 9) rotate(6) scale(-.54 .66) translate(-40 -11)" />
            <g className="mouse-eyes">
              <path d="M15 15h3v4h-3zM26 15h3v4h-3z"/>
              <path fill="white" d="M15 15h1v1h-1zM26 15h1v1h-1z"/>
            </g>
            <path fill="#d37368" d="M20 20h4v2h-1v1h-2v-1h-1z"/>
            <path fill="var(--paper)" d="M1 18h5v1H1zM6 19h6v1H6zM2 22h9v1H2zM38 18h5v1h-5zM32 19h6v1h-6zM33 22h9v1h-9z"/>
            {reply?.gesture === "cheese" && (
              <g className="mouse-cheese">
                <path d="M0 26v-9h2v-2h3v-2h4v2h2v2h2v9z"/>
                <path fill="#ffd452" d="M1 25v-7h2v-2h3v-2h2v2h2v2h2v7z"/>
                <path fill="#e48a21" d="M1 18h11v1H1zM3 21h2v2H3zM8 20h2v2H8zM6 16h2v1H6z"/>
              </g>
            )}
            <path d="M6 26v-3h2v-1h6v1h2v3z"/>
            <path fill="#ffac96" d="M8 26v-2h6v2z"/>
            <g className="mouse-paw">
              <path d="M28 32v-9h2v-1h6v1h2v9z"/>
              <path fill="#ffac96" d="M30 26v-2h6v2z"/>
            </g>
          </svg>
        </span>
      </button>
      <div className="mouse-reply" role="status" aria-atomic="true">
        {reply && <span key={reply.gesture}>{reply.text}</span>}
      </div>
    </>
  );
}
