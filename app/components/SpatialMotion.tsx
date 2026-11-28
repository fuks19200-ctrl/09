"use client";
import { useEffect } from "react";

export default function SpatialMotion() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 951px) and (pointer: fine)");
    let frame = 0;
    let art: HTMLElement[] = [];
    function update() {
      frame = 0;
      if (reduced.matches || !desktop.matches) {
        art.forEach(el => el.style.removeProperty("--art-shift"));
        return;
      }
      const height = window.innerHeight;
      for (const el of art) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > height) continue;
        const shift = Math.max(-10, Math.min(10, (height / 2 - rect.top - rect.height / 2) * .025));
        el.style.setProperty("--art-shift", shift.toFixed(2) + "px");
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    function collect() { art = Array.from(document.querySelectorAll<HTMLElement>("[data-spatial-art]")); schedule(); }
    collect();
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", collect);
    reduced.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    const observer = new MutationObserver(collect);
    observer.observe(document.body, { childList:true, subtree:true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", collect);
      reduced.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
      art.forEach(el => el.style.removeProperty("--art-shift"));
    };
  }, []);
  return null;
}
