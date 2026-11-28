"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
type Card={src:string;title:string;moving:boolean};
const durations=[54,63,58,69,60];
const phases=[.12,.43,.23,.58,.34];
export default function PortfolioCarousel({cards,standalone=false}:{cards:Card[];standalone?:boolean}) {
  const [paused,setPaused]=useState(false);
  const [visible,setVisible]=useState(false);
  const [reduced,setReduced]=useState(false);
  const [hidden,setHidden]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=root.current;if(!node)return;
    const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>setReduced(preference.matches);
    const syncHidden=()=>setHidden(document.hidden);
    sync();syncHidden();
    preference.addEventListener("change",sync);
    document.addEventListener("visibilitychange",syncHidden);
    const observer=new IntersectionObserver(entries=>setVisible(entries.some(entry=>entry.isIntersecting)),{rootMargin:"80px"});
    observer.observe(node);
    return()=>{observer.disconnect();preference.removeEventListener("change",sync);document.removeEventListener("visibilitychange",syncHidden);};
  },[]);
  const stills=cards.filter(card=>!card.moving);
  const Heading=standalone?"h1":"h2";
  const lanes=Array.from({length:5},(_,lane)=>Array.from({length:6},(_,i)=>stills[(lane*2+i*5)%stills.length]).filter(Boolean));
  const running=!paused&&!reduced&&visible&&!hidden;
  return <div className="portfolio-live-hero" ref={root} data-running={running?"true":"false"}>
    <div className="portfolio-live-wall" aria-hidden="true">
      {lanes.map((lane,index)=><div className="portfolio-live-lane" key={index} style={{"--lane-duration":durations[index]+"s","--lane-delay":(-durations[index]*phases[index])+"s"} as CSSProperties}>
        <div className="portfolio-live-track">
          {[0,1].map(copy=><div className="portfolio-live-group" key={copy}>
            {lane.map((card,i)=><a key={card.src+"-"+i} className="portfolio-live-tile" href={card.src} target="_blank" rel="noopener noreferrer" tabIndex={-1} title={card.title}>
              <img src={card.src} alt="" draggable={false} decoding="async" loading="lazy"/>
              <span>{card.title}</span>
            </a>)}
          </div>)}
        </div>
      </div>)}
    </div>
    <div className="portfolio-live-veil" aria-hidden="true"/>
    <div className="portfolio-live-copy">
      <p className="portfolio-live-kicker"><i aria-hidden="true"/> MULTUM AI — PORTFOLIO</p>
      <Heading id="portfolio-title">Идеи становятся<br/><span>реальностью.</span></Heading>
      <p className="portfolio-live-subtitle">От первого промпта до готового продукта.</p>
      <div className="portfolio-live-actions">
        <a className="portfolio-live-cta portfolio-live-cta--dark" href={standalone?"#all-projects":"/portfolio/#all-projects"}>Все работы <span aria-hidden="true">↗</span></a>
        <a className="portfolio-live-cta portfolio-live-cta--light" href="/courses/#directions">Направления обучения</a>
      </div>
    </div>
    <div className="portfolio-live-status">
      <span className="portfolio-live-count">Портфолио <b>{cards.length}</b> работ</span>
      <button className="portfolio-live-toggle" type="button" onClick={()=>setPaused(value=>!value)} aria-pressed={paused} disabled={reduced}>
        {paused||reduced?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7z" fill="currentColor"/></svg>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/></svg>}
        {reduced?"Движение отключено":paused?"Возобновить движение":"Остановить движение"}
      </button>
    </div>
  </div>;
}
