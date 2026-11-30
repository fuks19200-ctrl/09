"use client";
import { useEffect,useState,useRef } from "react";
import { AccountNavButton } from "./Account";
import SiteSearch from "./SiteSearch";
import styles from "./EditorialHome.module.css";
type Active="home"|"about"|"courses"|"portfolio"|"services"|"faq"|"account";
export default function SiteNav({active,directionBack=false,editorial=false}:{active:Active;directionBack?:boolean;editorial?:boolean}){
 const [open,setOpen]=useState(false);
 const headerRef=useRef<HTMLElement>(null);
 const toggleRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const node=headerRef.current;if(!node)return;
  const enabled=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame=0;
  const reset=()=>{cancelAnimationFrame(frame);node.removeAttribute("data-light-tracking");node.style.removeProperty("--light-x");};
  const move=(e:PointerEvent)=>{if(!enabled.matches||e.pointerType!=="mouse")return;const x=e.clientX;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const r=node.getBoundingClientRect();node.style.setProperty("--light-x",Math.max(0,Math.min(r.width,x-r.left))+"px");node.setAttribute("data-light-tracking","true");});};
  node.addEventListener("pointermove",move,{passive:true});node.addEventListener("pointerleave",reset);enabled.addEventListener("change",reset);
  return()=>{reset();node.removeEventListener("pointermove",move);node.removeEventListener("pointerleave",reset);enabled.removeEventListener("change",reset);};
 },[editorial]);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key!=="Escape"||e.defaultPrevented||document.querySelector("dialog[open]"))return;setOpen(false);if(toggleRef.current?.getClientRects().length)toggleRef.current.focus({preventScroll:true});};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[open]);
 const links=[["home","Home","/"],["about","About us","/about/"],["courses","Courses","/courses/"],["portfolio","Portfolio","/portfolio/"],["services","Services","/services/"]] as const;
 if(editorial)return <header ref={headerRef} className={styles.navHeader} data-material="glass" data-attention="V4" data-menu-open={open?"true":"false"}>
   <a className={styles.navBrand} href="/" aria-label="MULTUM AI — главная">MULTUM <span>AI</span></a>
   <button ref={toggleRef} className={styles.navToggle} type="button" aria-label={open?"Закрыть меню":"Открыть меню"} aria-expanded={open} aria-controls="editorial-site-nav" onClick={()=>setOpen(v=>!v)}>{open?"Закрыть":"Меню"}</button>
   <nav id="editorial-site-nav" className={styles.navLinks} aria-label="Основная навигация" onClick={()=>setOpen(false)}>
    <SiteSearch className={styles.navSearch}/>
    {links.slice(0,4).map(([id,label,href])=><a key={id} className={styles.navLink} href={href} lang="en" aria-current={active===id?"page":undefined}>{label}</a>)}
    <a className={styles.navLink} href="/faq/" aria-current={active==="faq"?"page":undefined}>FAQ</a>
    <a className={styles.navLink} href="/services/" lang="en" aria-current={active==="services"?"page":undefined}>Services</a>
    <AccountNavButton className={styles.navLogin}/>
   </nav>
 </header>;
 return <header className={"site-header site-header--responsive"+(directionBack?" site-header--direction":active==="home"?" site-header--home":"")} data-menu-open={open?"true":"false"}>
   {(!directionBack||active==="home")&&<a className="home-nav-wordmark" href="/" aria-label="MULTUM AI — главная"><svg className="reference-mark" width="42" height="26" viewBox="0 0 44 28" fill="none" aria-hidden="true"><path d="M3 23L13 7Q16 2 20 8L23 13L27 7Q30 2 34 8L41 23" stroke="#FF4D00" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="multum-nav-name">MULTUM <span>AI</span></span></a>}
   {directionBack&&<a className="direction-back" href="/courses/">← Все направления</a>}
   <button ref={toggleRef} className="mobile-menu-toggle" data-glass="white" type="button" aria-label={open?"Закрыть меню":"Открыть меню"} aria-expanded={open} aria-controls="multum-site-nav" onClick={()=>setOpen(v=>!v)}>{open?"×":"☰"}</button>
   <nav id="multum-site-nav" className="site-nav" data-glass="white" aria-label="Main navigation" onClick={()=>setOpen(false)}>
    <SiteSearch/>
    {links.slice(0,4).map(([id,label,href])=><a key={id} className="site-nav__item" href={href} aria-current={active===id?"page":undefined}>{label}</a>)}
    <a className="site-nav__item" href="/faq/" aria-current={active==="faq"?"page":undefined}>FAQ</a>
    <a className="site-nav__item" href="/services/" aria-current={active==="services"?"page":undefined}>Services</a>
    <AccountNavButton/>
   </nav>
 </header>;
}