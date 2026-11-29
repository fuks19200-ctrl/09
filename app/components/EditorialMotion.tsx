"use client";
import {useEffect} from "react";
export default function EditorialMotion(){
 useEffect(()=>{
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||!window.matchMedia("(min-width: 801px)").matches||!window.IntersectionObserver)return;
  const seen=new WeakSet<Element>();
  const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);if(seen.has(e.target))continue;seen.add(e.target);if(typeof (e.target as HTMLElement).animate==="function")(e.target as HTMLElement).animate([{opacity:.88,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:440,easing:"cubic-bezier(.2,.7,.25,1)"});}}, {threshold:.18});
  const selector=".editorial-section-head,.school-manifesto-panel,.decision-panel,.school-faq-list,.editorial-about .about-hero-copy,.studio-section-head,.studio-business,.studio-workflow-grid";
  let frame=0;
  const collect=()=>{frame=0;document.querySelectorAll(selector).forEach(el=>{if(!seen.has(el))observer.observe(el);});};
  const mutation=new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(collect);});mutation.observe(document.body,{childList:true,subtree:true});collect();
  return()=>{mutation.disconnect();observer.disconnect();if(frame)cancelAnimationFrame(frame);};
 },[]);
 return null;
}
