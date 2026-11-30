"use client";
import {useEffect,useRef,useState} from "react";
import styles from "./EditorialHome.module.css";
type Work={src:string;title:string};
export default function EditorialPortfolio({works,standalone=false}:{works:Work[];standalone?:boolean}){
 const root=useRef<HTMLElement>(null);
 const [visible,setVisible]=useState(false);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(false);
 const [hidden,setHidden]=useState(false);
 useEffect(()=>{
  const node=root.current;if(!node)return;
  const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
  const preference=()=>setReduced(mq.matches);
  const visibility=()=>setHidden(document.hidden);
  preference();visibility();
  mq.addEventListener("change",preference);
  document.addEventListener("visibilitychange",visibility);
  const observer=new IntersectionObserver(entries=>setVisible(entries.some(e=>e.isIntersecting)));
  observer.observe(node);
  return()=>{observer.disconnect();mq.removeEventListener("change",preference);document.removeEventListener("visibilitychange",visibility);};
 },[]);
 const Heading=standalone?"h1":"h2";
 const running=visible&&!paused&&!reduced&&!hidden&&works.length>1;
 return <section ref={root} className={styles.portfolio} data-attention-scope="portfolio" aria-labelledby="editorial-portfolio-title" id="portfolio">
  <div className={styles.portfolioHeading}><div><span className={styles.eyebrow}>Портфолио</span><Heading className={styles.title} data-attention="V1" id="editorial-portfolio-title">Идеи становятся реальностью.</Heading></div><a className={styles.textLink} href="/portfolio/works/">Все работы <span aria-hidden="true">↗</span></a></div>
  {works.length>0&&<><div className={styles.rail} data-running={running?"true":"false"} data-static={paused||reduced||works.length<2?"true":"false"} tabIndex={0} aria-label="Галерея работ"><div className={styles.track} data-attention-motion="portfolio">{[0,1].map(copy=><div className={styles.group} aria-hidden={copy===1?true:undefined} key={copy}>{works.map(w=><figure className={styles.tile} key={w.src}><img src={w.src} alt={copy===0?w.title:""} loading="lazy" decoding="async" draggable={false}/></figure>)}</div>)}</div></div>
  <div className={styles.portfolioControls}><button type="button" onClick={()=>setPaused(p=>!p)} disabled={reduced} aria-pressed={paused}>{reduced?"Движение отключено":paused?"Возобновить движение":"Остановить движение"}</button></div></>}
 </section>;
}
