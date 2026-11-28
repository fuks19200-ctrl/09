"use client";
import { useEffect,useState } from "react";
import { AccountNavButton } from "./Account";
type Active="home"|"about"|"courses"|"portfolio"|"services";
export default function SiteNav({active,directionBack=false}:{active:Active;directionBack?:boolean}){
 const [open,setOpen]=useState(false);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[]);
 const links=[["home","Home","/"],["about","About us",active==="home"?"#about":"/#about"],["courses","Courses","/courses/"],["portfolio","Portfolio","/portfolio/"],["services","Services","/services/"]] as const;
 return <header className={"site-header site-header--responsive"+(directionBack?" site-header--direction":active==="home"?" site-header--home":"")} data-menu-open={open?"true":"false"}>
   {(!directionBack||active==="home")&&<a className={"home-nav-wordmark"+(active==="home"?"":" mobile-only-wordmark")} href="/" aria-label="MULTUM AI — главная">MULTUM <span>AI</span></a>}
   {directionBack&&<a className="direction-back" href="/courses/#directions">← Все направления</a>}
   <button className="mobile-menu-toggle" data-glass="white" type="button" aria-label={open?"Закрыть меню":"Открыть меню"} aria-expanded={open} aria-controls="multum-site-nav" onClick={()=>setOpen(v=>!v)}>{open?"×":"☰"}</button>
   <nav id="multum-site-nav" className="site-nav" data-glass="white" aria-label="Main navigation" onClick={()=>setOpen(false)}>
    <button className="site-nav__item site-nav__search" type="button" aria-label="Search" disabled title="Search coming soon"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.3 4.3"/></svg></button>
    {links.slice(0,4).map(([id,label,href])=><a key={id} className="site-nav__item" href={href} aria-current={active===id?"page":undefined}>{label}</a>)}
    <button className="site-nav__item" type="button" disabled title="Coming soon">FAQ</button>
    <a className="site-nav__item" href="/services/" aria-current={active==="services"?"page":undefined}>Services</a>
    <AccountNavButton/>
   </nav>
 </header>;
}