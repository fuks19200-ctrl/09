"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent, CSSProperties } from "react";

const categories = [
  {id:"all", label:"Все работы"},
  {id:"visual", label:"AI-визуалы"},
  {id:"design", label:"Дизайн и брендинг"},
  {id:"digital", label:"Цифровые продукты"},
  {id:"motion", label:"3D и анимация"},
] as const;
type Category = Exclude<(typeof categories)[number]["id"],"all">;
type Card = {src:string;title:string;category:Category;moving:boolean;theme:string;featured:boolean};
const themes=[["automotive","Автомобили"],["beauty","Косметика и парфюмерия"],["architecture","Архитектура"],["fashion","Мода"],["electronics","Электроника"],["drinks","Напитки"],["art","Искусство"],["jewelry","Украшения"],["interiors","Интерьеры"],["portrait","Портреты"],["animals","Животные"],["digital","Цифровые продукты"],["motion","3D и анимация"],["design","Брендинг"]] as const;
const themeLabel=(id:string)=>themes.find(row=>row[0]===id)?.[1]||"MULTUM AI";
const guideKey="multum-portfolio-guide-v1";
type Spotlight={x:number;y:number;w:number;h:number;above:boolean;panelX:number;panelY:number};
// Scroll to actual card boundaries: widths vary in the editorial layout.
function scrollEditorial(node:HTMLDivElement,selector:string,direction:number){
  const origin=node.getBoundingClientRect().left+node.clientLeft;
  const padding=parseFloat(getComputedStyle(node).scrollPaddingLeft)||0;
  const max=Math.max(0,node.scrollWidth-node.clientWidth);
  const stops=Array.from(node.querySelectorAll<HTMLElement>(selector)).map(card=>Math.max(0,Math.min(max,card.getBoundingClientRect().left-origin+node.scrollLeft-padding)));
  const x=node.scrollLeft;
  const target=direction>0?stops.find(stop=>stop>x+5):stops.slice().reverse().find(stop=>stop<x-5);
  node.scrollTo({left:target??(direction>0?max:0),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}

export default function PortfolioGallery({cards,initialCollection}:{cards:Card[];initialCollection?:string}) {
  const [filter,setFilter]=useState<(typeof categories)[number]["id"]>("all");
  const [selected,setSelected]=useState<string|null>(null);
  const [collection,setCollection]=useState<string|null>(initialCollection||null);
  const collectionTrack=useRef<HTMLDivElement>(null);
  const [collectionEdges,setCollectionEdges]=useState({prev:false,next:false});
  useEffect(()=>{const node=collectionTrack.current;if(!node)return;const sync=()=>{const prev=node.scrollLeft>2;const next=node.scrollLeft+node.clientWidth<node.scrollWidth-2;setCollectionEdges(old=>old.prev===prev&&old.next===next?old:{prev,next});};sync();node.addEventListener("scroll",sync,{passive:true});const observer=new ResizeObserver(sync);observer.observe(node);return()=>{node.removeEventListener("scroll",sync);observer.disconnect();};},[cards.length]);
  const worksHeading=useRef<HTMLHeadingElement>(null);
  const collections=themes.flatMap(([id,label])=>{
    const items=cards.filter(card=>card.theme===id);
    const cover=items.find(card=>card.featured)||items[0];
    return cover?[{id,label,cover}]:[];
  });
  useEffect(()=>{
    const requested=new URLSearchParams(window.location.search).get("collection");
    if(!initialCollection&&requested&&cards.some(card=>card.theme===requested)){setCollection(requested);setFilter("all");}
  },[cards,initialCollection]);
  function chooseCollection(id:string|null){
    rememberGuide();window.location.href=id?"/portfolio/works/"+encodeURIComponent(id)+"/":"/portfolio/works/";
  }
  function scrollCollections(direction:number){
    const node=collectionTrack.current;
    if(node)scrollEditorial(node,".portfolio-collection-card",direction);
  }
  const dialog=useRef<HTMLDialogElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const guide=useRef<HTMLDialogElement>(null);
  const guideCard=useRef<HTMLAnchorElement|null>(null);
  const seenGuide=useRef(false);
  const [spotlight,setSpotlight]=useState<Spotlight|null>(null);
  function rememberGuide() {
    seenGuide.current=true;
    try{sessionStorage.setItem(guideKey,"1");}catch{}
  }
  function measureSpotlight(card:HTMLAnchorElement):Spotlight {
    const rect=card.getBoundingClientRect();
    const width=window.innerWidth,height=window.innerHeight;
    const x=Math.max(8,rect.left),y=Math.max(8,rect.top);
    const w=Math.max(0,Math.min(rect.right,width-8)-x);
    const h=Math.max(0,Math.min(rect.bottom,height-8)-y);
    const panelWidth=Math.min(300,width-32);
    const above=y>height-(y+h);
    const panelX=Math.max(16,Math.min(width-panelWidth-16,x+w/2-panelWidth/2));
    const panelY=above?Math.max(16,y-16):Math.min(height-16,y+h+16);
    return {x,y,w,h,above,panelX,panelY};
  }
  useEffect(()=>{
    try{if(sessionStorage.getItem(guideKey)==="1")seenGuide.current=true;}catch{}
    if(initialCollection||seenGuide.current||filter!=="all"||collection||!cards.length||new URLSearchParams(window.location.search).has("collection"))return;
    const card=track.current?.querySelector<HTMLAnchorElement>(".portfolio-gallery-card");
    if(!card||!guide.current||typeof guide.current.showModal!=="function")return;
    let timer=0;
    const observer=new IntersectionObserver(entries=>{
      window.clearTimeout(timer);
      if(!entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.78))return;
      timer=window.setTimeout(()=>{
        if(seenGuide.current||dialog.current?.open||!card.isConnected)return;
        const rect=card.getBoundingClientRect();
        if(rect.top<8||rect.bottom>window.innerHeight+8||window.innerHeight<570||Math.max(rect.top,window.innerHeight-rect.bottom)<250)return;
        guideCard.current=card;
        setSpotlight(measureSpotlight(card));
        observer.disconnect();
      },350);
    },{threshold:[0,.78,1]});
    observer.observe(card);
    return()=>{window.clearTimeout(timer);observer.disconnect();};
  },[filter,collection,cards.length,initialCollection]);
  useEffect(()=>{
    if(!spotlight||!guide.current)return;
    if(!guide.current.open)guide.current.showModal();
    const update=()=>{if(guideCard.current)setSpotlight(measureSpotlight(guideCard.current));};
    window.addEventListener("resize",update);
    window.addEventListener("scroll",update,{passive:true,capture:true});
    return()=>{window.removeEventListener("resize",update);window.removeEventListener("scroll",update,true);};
  },[Boolean(spotlight)]);
  function dismissGuide(openWork=false) {
    rememberGuide();
    guide.current?.close();
    setSpotlight(null);
    if(openWork&&cards[0]&&dialog.current){
      trigger.current=guideCard.current;
      setSelected(cards[0].src);
      dialog.current.showModal();
    }else{
      guideCard.current?.focus({preventScroll:true});
    }
  }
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
  },[filter,collection]);
  function slide(direction:number) {
    const node=track.current;
    if(!node)return;
    scrollEditorial(node,".portfolio-gallery-card",direction);
  }
  const trigger=useRef<HTMLAnchorElement|null>(null);
  const touchStart=useRef<{x:number;y:number}|null>(null);
  const visible=cards.filter(card=>(!collection||card.theme===collection)&&(filter==="all"||card.category===filter));
  const active=visible.find(card=>card.src===selected);
  const index=visible.findIndex(card=>card.src===selected);
  const previewStart=Math.max(0,Math.min(index-1,visible.length-4));
  const previews=index>=0?visible.slice(previewStart,previewStart+4):[];
  function move(step:number) {
    if(visible.length<2)return;
    setSelected(visible[(index+step+visible.length)%visible.length].src);
  }
  function open(e:MouseEvent<HTMLAnchorElement>,src:string) {
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(!dialog.current||typeof dialog.current.showModal!=="function")return;
    e.preventDefault();
    rememberGuide();
    trigger.current=e.currentTarget;
    setSelected(src);
    dialog.current.showModal();
  }
  const modalOpen=Boolean(selected)||Boolean(spotlight);
  useEffect(()=>{
    if(!modalOpen)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return()=>{document.body.style.overflow=previous;};
  },[modalOpen]);
  function close() {dialog.current?.close();}
  return <div id="all-projects" className="portfolio-gallery">
    <header className="portfolio-gallery-heading">
      <div>
        <p className="portfolio-gallery-kicker"><span/> MULTUM AI / CREATIVE STUDIO</p>
        <h1>{collection?themeLabel(collection):<>Все <em>работы.</em></>}</h1>
      </div>
      <p>Визуальные истории, созданные с помощью искусственного интеллекта. Выберите коллекцию или исследуйте все работы.</p>
    </header>
    <section className="portfolio-collections" aria-label="Тематические коллекции">
      <div className="portfolio-collections-top"><div><p className="portfolio-gallery-kicker">CURATED COLLECTIONS</p><h3>Коллекции</h3></div>
      <div className="portfolio-gallery-carousel-nav"><button type="button" data-glass="white" disabled={!collectionEdges.prev} onClick={()=>scrollCollections(-1)} aria-label="Предыдущая коллекция">←</button><button type="button" data-glass="white" disabled={!collectionEdges.next} onClick={()=>scrollCollections(1)} aria-label="Следующая коллекция">→</button></div></div>
      <div className="portfolio-collections-track" ref={collectionTrack} tabIndex={0} aria-label="Листайте коллекции" onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();scrollCollections(e.key==="ArrowLeft"?-1:1);}}}>
        {collections.map((theme,i)=><button type="button" className="portfolio-collection-card" data-rhythm={i%5} key={theme.id} aria-pressed={collection===theme.id} onClick={()=>chooseCollection(theme.id)}>
          <div className="portfolio-collection-media"><img src={theme.cover.src} alt="" loading="lazy" decoding="async"/><span className="portfolio-collection-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 18 18 6M6 6h12v12"/></svg></span></div>
          <div className="portfolio-collection-meta"><span className="portfolio-collection-title">{theme.label}</span><span className="portfolio-collection-caption">Смотреть серию</span></div>
        </button>)}
      </div>
    </section>
    <div className="portfolio-works-heading"><h2 ref={worksHeading}>{collection?themeLabel(collection):"Все проекты"}</h2>{collection&&<button type="button" data-glass="white" onClick={()=>chooseCollection(null)}>← Все работы</button>}</div>
    {!collection&&<nav className="portfolio-gallery-filters" aria-label="Фильтр работ">
      {categories.filter(item=>item.id==="all"||cards.some(card=>card.category===item.id)).map(item=><button key={item.id} type="button" data-glass={filter===item.id?"orange":"white"} aria-pressed={filter===item.id} onClick={()=>{rememberGuide();setFilter(item.id);}}>{item.label}</button>)}
    </nav>}
    <div className="portfolio-gallery-carousel" role="region" aria-roledescription="карусель" aria-label="Галерея проектов">
      <div className="portfolio-gallery-carousel-nav">
        <button type="button" data-glass="white" aria-label="Листать работы влево" disabled={!edges.prev} onClick={()=>slide(-1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
        <button type="button" data-glass="white" aria-label="Листать работы вправо" disabled={!edges.next} onClick={()=>slide(1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
      </div>
      <div className="portfolio-gallery-track" key={filter+"-"+(collection||"all")} ref={track} tabIndex={0} aria-label="Листайте работы горизонтально" onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();slide(e.key==="ArrowLeft"?-1:1);}}}>
      {visible.map((card,i)=><a className="portfolio-gallery-card" data-rhythm={i%5} key={card.src} href={card.src} target="_blank" rel="noopener noreferrer" onClick={e=>open(e,card.src)} aria-label={"Открыть: "+card.title}>
        <div className="portfolio-gallery-media">
          <img src={card.src} alt={card.title} loading="lazy" decoding="async"/>
          {card.moving&&<span className="portfolio-gallery-motion"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m8 5 12 7-12 7z"/></svg> MOTION</span>}
          <span className="portfolio-gallery-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 18 18 6M6 6h12v12"/></svg></span>
        </div>
        <div className="portfolio-gallery-meta"><span className="portfolio-project-title">{card.title}</span><span className="portfolio-project-category">{themeLabel(card.theme)}</span></div>
      </a>)}
      {!visible.length&&<p className="portfolio-gallery-empty">В этом направлении пока нет опубликованных работ.</p>}
      </div>
    </div>
    <footer className="portfolio-gallery-footer">
      <div><p className="portfolio-gallery-kicker">CREATE WITH MULTUM</p><h2>Создавайте <em>своё.</em></h2><p>Освойте инструменты, с которыми идея превращается в результат.</p></div>
      <a className="portfolio-live-cta portfolio-live-cta--dark" data-glass="orange" href="/courses/">Выбрать направление <span aria-hidden="true">↗</span></a>
    </footer>
    <dialog ref={guide} className="portfolio-guide" aria-label="Подсказка по портфолио" onCancel={e=>{e.preventDefault();dismissGuide();}} onClick={e=>{if(e.target===e.currentTarget)dismissGuide();}}>
      {spotlight&&cards[0]&&<>
        <button type="button" className="portfolio-guide-spot" aria-label="Открыть работу" onClick={()=>dismissGuide(true)} style={{left:spotlight.x,top:spotlight.y,width:spotlight.w,height:spotlight.h} as CSSProperties}>
          <span className="portfolio-guide-spot-border"/>
        </button>
        <div className="portfolio-guide-panel" data-glass="white" data-above={spotlight.above?"true":"false"} style={{left:spotlight.panelX,top:spotlight.panelY,"--guide-arrow-x":Math.max(20,Math.min(Math.min(300,typeof window==="undefined"?300:window.innerWidth-32)-20,spotlight.x+spotlight.w/2-spotlight.panelX))+"px"} as CSSProperties}>
          <button type="button" className="portfolio-guide-close" aria-label="Закрыть подсказку" onClick={()=>dismissGuide()}>×</button>
          <p className="portfolio-guide-kicker">MULTUM AI / PORTFOLIO</p>
          <h3>Нажми на работу</h3>
          <p>Рассмотри детали в полном размере. Листай карусель, чтобы увидеть другие проекты.</p>
          <button type="button" data-glass="orange" className="portfolio-guide-action" onClick={()=>dismissGuide(true)} autoFocus>Нажми <span aria-hidden="true">↗</span></button>
          <button type="button" className="portfolio-guide-skip" onClick={()=>dismissGuide()}>Пропустить</button>
        </div>
      </>}
    </dialog>
    <dialog ref={dialog} className="portfolio-gallery-dialog portfolio-art-dialog" aria-label={active?.title||"Просмотр работы"} onClose={()=>{setSelected(null);trigger.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)close();}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1);}}}>
      {active&&<div className="portfolio-art-viewer">
        <div className="portfolio-art-media" onTouchStart={e=>{const t=e.touches[0];touchStart.current=t?{x:t.clientX,y:t.clientY}:null;}} onTouchCancel={()=>{touchStart.current=null;}} onTouchEnd={e=>{const start=touchStart.current;touchStart.current=null;const t=e.changedTouches[0];if(!start||!t)return;const dx=t.clientX-start.x,dy=t.clientY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);}}>
          <img key={active.src} src={active.src} alt={active.title} decoding="async"/>
        </div>
        <aside className="portfolio-art-info">
          <div className="portfolio-art-brand"><span>MULTUM <em>AI</em></span><span>CREATIVE STUDIO</span></div>
          <button className="portfolio-art-close" type="button" onClick={close} aria-label="Закрыть просмотр" autoFocus><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
          <div className="portfolio-art-copy" aria-live="polite">
            <p className="portfolio-art-category"><span aria-hidden="true"/>{themeLabel(active.theme)}</p>
            <h3>{active.title}</h3>
            <a className="portfolio-art-original" href={active.src} target="_blank" rel="noopener noreferrer">Открыть оригинал <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg></a>
          </div>
          <div className="portfolio-art-controls">
            {visible.length>1&&<div className="portfolio-art-preview"><p>В этой галерее</p><div className="portfolio-art-thumbs">{previews.map(card=><button type="button" key={card.src} aria-label={"Открыть: "+card.title} aria-pressed={card.src===active.src} onClick={()=>setSelected(card.src)}><img src={card.src} alt="" loading="lazy" decoding="async"/></button>)}</div></div>}
            <div className="portfolio-art-navigation">
              <button type="button" disabled={visible.length<2} onClick={()=>move(-1)} aria-label="Предыдущая работа"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
              <button type="button" disabled={visible.length<2} onClick={()=>move(1)} aria-label="Следующая работа"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
            </div>
          </div>
        </aside>
      </div>}
    </dialog>
  </div>;
}
