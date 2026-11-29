"use client";
import { useEffect,useState } from "react";
import { AccountNavButton } from "./Account";
import SiteSearch from "./SiteSearch";
type Active="home"|"about"|"courses"|"portfolio"|"services"|"faq"|"account";
export default function SiteNav({active,directionBack=false}:{active:Active;directionBack?:boolean}){
 const [open,setOpen]=useState(false);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[]);
 const links=[["home","Home","/"],["about","About us","/about/"],["courses","Courses","/courses/"],["portfolio","Portfolio","/portfolio/"],["services","Services","/services/"]] as const;
 return <header className={"site-header site-header--responsive"+(directionBack?" site-header--direction":active==="home"?" site-header--home":"")} data-menu-open={open?"true":"false"}>
   {(!directionBack||active==="home")&&<a className={"home-nav-wordmark"+(active==="home"?"":" mobile-only-wordmark")} href="/" aria-label="MULTUM AI — главная"><svg className="reference-mark" width="42" height="26" viewBox="0 0 44 28" fill="none" aria-hidden="true"><path d="M3 23L13 7Q16 2 20 8L23 13L27 7Q30 2 34 8L41 23" stroke="#FF4D00" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></svg>MULTUM <span>AI</span></a>}
   {directionBack&&<a className="direction-back" href="/courses/">← Все направления</a>}
   <button className="mobile-menu-toggle" data-glass="white" type="button" aria-label={open?"Закрыть меню":"Открыть меню"} aria-expanded={open} aria-controls="multum-site-nav" onClick={()=>setOpen(v=>!v)}>{open?"×":"☰"}</button>
   <nav id="multum-site-nav" className="site-nav" data-glass="white" aria-label="Main navigation" onClick={()=>setOpen(false)}>
    <SiteSearch/>
    {links.slice(0,4).map(([id,label,href])=><a key={id} className="site-nav__item" href={href} aria-current={active===id?"page":undefined}>{label}</a>)}
    <a className="site-nav__item" href="/faq/" aria-current={active==="faq"?"page":undefined}>FAQ</a>
    <a className="site-nav__item" href="/services/" aria-current={active==="services"?"page":undefined}>Services</a>
    <AccountNavButton/>
   </nav>
 </header>;
}