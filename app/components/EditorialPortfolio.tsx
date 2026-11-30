"use client";
import ResponsiveImage from "./ResponsiveImage";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import styles from "./EditorialLivePortfolio.module.css";
type Work={src:string;title:string;theme:string};
const durations=[54,63,58,69,60], phases=[.12,.43,.23,.58,.34];
export default function EditorialPortfolio({works,standalone=false}:{works:Work[];standalone?:boolean}){
 const root=useRef<HTMLElement>(null);
 const [visible,setVisible]=useState(false),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[hidden,setHidden]=useState(false),[compact,setCompact]=useState(false);
 useEffect(()=>{
  const node=root.current;if(!node)return;
  const mq=window.matchMedia("(prefers-reduced-motion: reduce)"),mobile=window.matchMedia("(max-width: 800px)");
  const sync=()=>{setReduced(mq.matches);setCompact(mobile.matches);};
  const visibility=()=>setHidden(document.hidden);
  sync();visibility();mq.addEventListener("change",sync);mobile.addEventListener("change",sync);document.addEventListener("visibilitychange",visibility);
  const observer=new IntersectionObserver(entries=>setVisible(entries.some(e=>e.isIntersecting)),{rootMargin:"80px"});observer.observe(node);
  return()=>{observer.disconnect();mq.removeEventListener("change",sync);mobile.removeEventListener("change",sync);document.removeEventListener("visibilitychange",visibility);};
 },[]);
 const Heading=standalone?"h1":"h2";
 const count=Math.max(1,Math.min(compact?3:5,works.length)),pool=works.slice(0,count*6);
 const lanes=Array.from({length:count},(_,n)=>{
  const unique=pool.filter((_,i)=>i%count===n);
  return unique.length?Array.from({length:unique.length*Math.max(1,Math.ceil(6/unique.length))},(_,i)=>unique[i%unique.length]):[];
 });
 const running=visible&&!paused&&!reduced&&!hidden&&works.length>1;
 return <section ref={root} id="portfolio" className={styles.hero} data-density="creative" data-rhythm="creativity" data-attention-scope="portfolio" data-running={running?"true":"false"} aria-labelledby="editorial-portfolio-title">
  <div className={styles.wall} data-attention="V5" aria-hidden="true" style={{"--lane-count":count} as CSSProperties}>
   {lanes.map((lane,n)=><div className={styles.lane} data-portfolio-lane={n} key={n} style={{"--lane-duration":durations[n]+"s","--lane-delay":(-durations[n]*phases[n])+"s"} as CSSProperties}>
    <div className={styles.track} data-attention-motion="portfolio">
     {[0,1].map(copy=><div className={styles.group} key={copy}>{lane.map((w,i)=><figure className={styles.tile} key={w.src+"-"+i}><ResponsiveImage sizes="(max-width: 800px) 48vw, 28vw" src={w.src} alt="" draggable={false} decoding="async" loading="lazy"/></figure>)}</div>)}
    </div>
   </div>)}
  </div>
  <div className={styles.veil} aria-hidden="true"/>
  <div className={styles.copy}>
   <p className={styles.kicker}>MULTUM AI — PORTFOLIO</p>
   <Heading id="editorial-portfolio-title" data-attention="V1">Идеи становятся<br/>реальностью.</Heading>
   <p className={styles.subtitle} data-attention="V3">От первого промпта до готового продукта.</p>
   <div className={styles.actions}><a className={styles.primary} data-attention="V2" href="/portfolio/works/">Все работы <span aria-hidden="true">↗</span></a><a className={styles.secondary} href="/courses/">Направления обучения</a></div>
  </div>
  {works.length>1&&<div className={styles.status}><button className={styles.toggle} type="button" onClick={()=>setPaused(p=>!p)} aria-pressed={paused} disabled={reduced}>{reduced?"Движение отключено":paused?"Возобновить движение":"Остановить движение"}</button></div>}
 </section>;
}
