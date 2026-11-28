"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

const categories = [
  {id:"all", label:"Все работы"},
  {id:"visual", label:"AI-визуалы"},
  {id:"design", label:"Дизайн и брендинг"},
  {id:"digital", label:"Цифровые продукты"},
  {id:"motion", label:"3D и анимация"},
] as const;
type Category = Exclude<(typeof categories)[number]["id"],"all">;
type Card = {src:string;title:string;category:Category;moving:boolean};
const labelFor=(id:Category)=>categories.find(item=>item.id===id)?.label||"MULTUM AI";

export default function PortfolioGallery({cards}:{cards:Card[]}) {
  const [filter,setFilter]=useState<(typeof categories)[number]["id"]>("all");
  const [selected,setSelected]=useState<string|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const [edges,setEdges]=useState({prev:false,next:false});
  useEffect(()=>{
    const node=track.current;
    if(!node)return;
    const sync=()=>{
      const prev=node.scrollLeft>2;
      const next=node.scrollLeft+node.clientWidth<node.scrollWidth-2;
      setEdges(old=>old.prev===prev&&old.next===next?old:{prev,next});
    };
    sync();
    node.addEventListener("scroll",sync,{passive:true});
    const observer=new ResizeObserver(sync);
    observer.observe(node);
    return()=>{node.removeEventListener("scroll",sync);observer.disconnect();};
  },[filter]);
  function slide(direction:number) {
    const node=track.current;
    if(!node)return;
    const first=node.querySelector<HTMLElement>(".portfolio-gallery-card");
    if(!first)return;
    const gap=parseFloat(getComputedStyle(node).columnGap)||0;
    const step=first.getBoundingClientRect().width+gap;
    const target=Math.round(node.scrollLeft/step)+direction;
    node.scrollTo({left:Math.max(0,target*step),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }
  const trigger=useRef<HTMLAnchorElement|null>(null);
  const visible=cards.filter(card=>filter==="all"||card.category===filter);
  const active=visible.find(card=>card.src===selected);
  const index=visible.findIndex(card=>card.src===selected);
  function move(step:number) {
    if(visible.length<2)return;
    setSelected(visible[(index+step+visible.length)%visible.length].src);
  }
  function open(e:MouseEvent<HTMLAnchorElement>,src:string) {
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(!dialog.current||typeof dialog.current.showModal!=="function")return;
    e.preventDefault();
    trigger.current=e.currentTarget;
    setSelected(src);
    dialog.current.showModal();
  }
  useEffect(()=>{
    if(!selected)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return()=>{document.body.style.overflow=previous;};
  },[selected]);
  function close() {dialog.current?.close();}
  return <div id="all-projects" className="portfolio-gallery">
    <header className="portfolio-gallery-heading">
      <div>
        <p className="portfolio-gallery-kicker"><span/> MULTUM AI / CREATIVE STUDIO</p>
        <h2>Все <em>работы.</em></h2>
      </div>
      <p>От визуальной идеи до цифрового продукта. Исследуйте возможности искусственного интеллекта через наши проекты.</p>
    </header>
    <nav className="portfolio-gallery-filters" aria-label="Фильтр работ">
      {categories.map(item=><button key={item.id} type="button" data-glass={filter===item.id?"orange":"white"} aria-pressed={filter===item.id} onClick={()=>setFilter(item.id)}>{item.label}</button>)}
    </nav>
    <div className="portfolio-gallery-carousel" role="region" aria-roledescription="карусель" aria-label="Галерея проектов">
      <div className="portfolio-gallery-carousel-nav">
        <button type="button" data-glass="white" aria-label="Листать работы влево" disabled={!edges.prev} onClick={()=>slide(-1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
        <button type="button" data-glass="white" aria-label="Листать работы вправо" disabled={!edges.next} onClick={()=>slide(1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
      </div>
      <div className="portfolio-gallery-track" key={filter} ref={track} tabIndex={0} aria-label="Листайте работы горизонтально" onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();slide(e.key==="ArrowLeft"?-1:1);}}}>
      {visible.map(card=><a className="portfolio-gallery-card" key={card.src} href={card.src} target="_blank" rel="noopener noreferrer" onClick={e=>open(e,card.src)} aria-label={"Открыть: "+card.title}>
        <div className="portfolio-gallery-media">
          <img src={card.src} alt={card.title} loading="lazy" decoding="async"/>
          {card.moving&&<span className="portfolio-gallery-motion"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m8 5 12 7-12 7z"/></svg> MOTION</span>}
          <span className="portfolio-gallery-arrow" aria-hidden="true">↗</span>
        </div>
        <div className="portfolio-gallery-meta"><h3>{card.title}</h3><span>{labelFor(card.category)}</span></div>
      </a>)}
      {!visible.length&&<p className="portfolio-gallery-empty">В этом направлении пока нет опубликованных работ.</p>}
      </div>
    </div>
    <footer className="portfolio-gallery-footer">
      <div><p className="portfolio-gallery-kicker">CREATE WITH MULTUM</p><h2>Создавайте <em>своё.</em></h2><p>Освойте инструменты, с которыми идея превращается в результат.</p></div>
      <a className="portfolio-live-cta portfolio-live-cta--dark" data-glass="orange" href="/courses/#directions">Выбрать направление <span aria-hidden="true">↗</span></a>
    </footer>
    <dialog ref={dialog} className="portfolio-gallery-dialog" data-glass="white" aria-label={active?.title||"Просмотр работы"} onClose={()=>{setSelected(null);trigger.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)close();}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1);}}}>
      {active&&<div className="portfolio-gallery-viewer">
        <div className="portfolio-gallery-viewer-top"><div><p>{labelFor(active.category)}</p><h3>{active.title}</h3></div><button type="button" data-glass="white" onClick={close} aria-label="Закрыть просмотр" autoFocus>×</button></div>
        <div className="portfolio-gallery-viewer-media"><img src={active.src} alt={active.title}/></div>
        <div className="portfolio-gallery-viewer-bottom">
          <button type="button" data-glass="white" disabled={visible.length<2} onClick={()=>move(-1)} aria-label="Предыдущая работа">←</button>
          <a href={active.src} target="_blank" rel="noopener noreferrer">Открыть оригинал ↗</a>
          <button type="button" data-glass="white" disabled={visible.length<2} onClick={()=>move(1)} aria-label="Следующая работа">→</button>
        </div>
      </div>}
    </dialog>
  </div>;
}
