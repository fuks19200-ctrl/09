"use client";
import { useEffect } from "react";

export default function SpatialMotion() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 951px) and (pointer: fine)");
    const contrast = window.matchMedia("(prefers-contrast: more)");
    let frame = 0;
    let art: HTMLElement[] = [];
    let ribbons: HTMLElement[] = [];

    function resetRibbon(el: HTMLElement) {
      el.removeAttribute("data-ribbon-motion");
      el.style.removeProperty("--ribbon-view-start");
      el.style.removeProperty("--ribbon-view-height");
      el.style.removeProperty("--ribbon-entry");
    }

    function update() {
      frame = 0;
      const height = window.innerHeight;
      // The visible window moves over one continuous ribbon field.
      // Negative offsets are intentional while entering the field below the hero.
      // The image itself never restarts at a chapter boundary.
      for (const el of ribbons) {
        const rect = el.getBoundingClientRect();
        const hero = el.querySelector<HTMLElement>(".home-hero--editorial");
        const overlap = window.innerWidth <= 800 ? 95 : Math.max(100, Math.min(190, window.innerWidth * .13));
        const entry = hero ? Math.max(0, hero.getBoundingClientRect().bottom - rect.top - overlap) : 0;
        el.style.setProperty("--ribbon-entry", entry.toFixed(1) + "px");
        if (reduced.matches || contrast.matches || height <= 0) {
          el.removeAttribute("data-ribbon-motion");
          continue;
        }
        el.style.setProperty("--ribbon-view-start", (-rect.top-entry).toFixed(1) + "px");
        el.style.setProperty("--ribbon-view-height", height + "px");
        if (!el.hasAttribute("data-ribbon-motion")) el.setAttribute("data-ribbon-motion", "");
      }
      if (reduced.matches || !desktop.matches) {
        art.forEach(el => el.style.removeProperty("--art-shift"));
        return;
      }
      for (const el of art) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > height) continue;
        const shift = Math.max(-10, Math.min(10, (height / 2 - rect.top - rect.height / 2) * .025));
        el.style.setProperty("--art-shift", shift.toFixed(2) + "px");
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    function collect() {
      const next = Array.from(document.querySelectorAll<HTMLElement>(
        "main.site-background"
      ));
      ribbons.filter(el => !next.includes(el)).forEach(resetRibbon);
      ribbons = next;
      art = Array.from(document.querySelectorAll<HTMLElement>("[data-spatial-art]"));
      schedule();
    }
    collect();
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", collect);
    reduced.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    contrast.addEventListener("change", schedule);
    const observer = new MutationObserver(collect);
    observer.observe(document.body, { childList:true, subtree:true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", collect);
      reduced.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      contrast.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
      art.forEach(el => el.style.removeProperty("--art-shift"));
      ribbons.forEach(resetRibbon);
    };
  }, []);
  return null;
}
