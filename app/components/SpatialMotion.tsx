"use client";
import { useEffect } from "react";

export default function SpatialMotion() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 951px) and (pointer: fine)");
    let frame = 0;
    let layoutFrame = 0;
    let art: HTMLElement[] = [];
    let canvases: HTMLElement[] = [];
    const sizeObserver = new ResizeObserver(scheduleLayout);

    // Measure the hero seam only when layout changes, never during scrolling.
    function measureLayout() {
      layoutFrame = 0;
      for (const el of canvases) {
        const hero = el.querySelector<HTMLElement>(".home-hero--editorial");
        if (!hero) {
          el.style.removeProperty("--ribbon-entry");
          continue;
        }
        const overlap = window.innerWidth <= 800 ? 95 : Math.max(100, Math.min(190, window.innerWidth * .13));
        const entry = Math.max(0, hero.getBoundingClientRect().bottom - el.getBoundingClientRect().top - overlap);
        el.style.setProperty("--ribbon-entry", entry.toFixed(1) + "px");
      }
    }
    function scheduleLayout() {
      if (!layoutFrame) layoutFrame = requestAnimationFrame(measureLayout);
    }

    // The global ribbon reveal is CSS-only. Existing artwork parallax is
    // limited to visible desktop elements and disabled for reduced motion.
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
        const value = shift.toFixed(2) + "px";
        if (el.style.getPropertyValue("--art-shift") !== value) el.style.setProperty("--art-shift", value);
      }
    }
    function schedule() { if (!frame && art.length) frame = requestAnimationFrame(update); }
    function collect() {
      const next = Array.from(document.querySelectorAll<HTMLElement>("main.site-background"));
      canvases.filter(el => !next.includes(el)).forEach(el => el.style.removeProperty("--ribbon-entry"));
      canvases = next;
      sizeObserver.disconnect();
      for (const el of canvases) {
        sizeObserver.observe(el);
        const hero = el.querySelector<HTMLElement>(".home-hero--editorial");
        if (hero) sizeObserver.observe(hero);
      }
      art = Array.from(document.querySelectorAll<HTMLElement>("[data-spatial-art]"));
      scheduleLayout();
      schedule();
    }
    collect();
    window.addEventListener("scroll", schedule, {passive:true,capture:true});
    window.addEventListener("resize", scheduleLayout);
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    const observer = new MutationObserver(collect);
    observer.observe(document.body, {childList:true,subtree:true});
    return () => {
      observer.disconnect();
      sizeObserver.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", scheduleLayout);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
      if (layoutFrame) cancelAnimationFrame(layoutFrame);
      art.forEach(el => el.style.removeProperty("--art-shift"));
      canvases.forEach(el => el.style.removeProperty("--ribbon-entry"));
    };
  }, []);
  return null;
}
