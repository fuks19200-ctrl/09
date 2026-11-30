"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import styles from "./EditorialHome.module.css";
import ResponsiveImage from "./ResponsiveImage";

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

export default function PortfolioGallery({cards,initialCollection}:{cards:Card[];initialCollection?:string}){
 const [filter,setFilter]=useState<(typeof categories)[number]["id"]>("all");
 const [selected,setSelected]=useState<string|null>(null);
 const [collection,setCollection]=useState<string|null>(initialCollection||null);
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLAnchorElement|null>(null);
 const touch=useRef<{x:number;y:number}|null>(null);
 const collections=themes.flatMap(([id,label])=>{const items=cards.filter(c=>c.theme===id);const cover=items.find(c=>c.featured)||items[0];return cover?[{id,label,cover,count:items.length}]:[];});
 useEffect(()=>{const requested=new URLSearchParams(window.location.search).get("collection");if(!initialCollection&&requested&&cards.some(c=>c.theme===requested))setCollection(requested);},[cards,initialCollection]);
 const visible=cards.filter(c=>(!collection||c.theme===collection)&&(filter==="all"||c.category===filter));
 const index=visible.findIndex(c=>c.src===selected);
 const active=visible[index];
 function move(step:number){if(index>=0&&visible.length>1)setSelected(visible[(index+step+visible.length)%visible.length].src);}
 function open(e:MouseEvent<HTMLAnchorElement>,src:string){if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.current?.showModal)return;e.preventDefault();trigger.current=e.currentTarget;setSelected(src);dialog.current.showModal();}
 return <>
 <section className={styles.pageIntro}><a className={styles.back} href={collection?"/portfolio/works/":"/portfolio/"}>← {collection?"Все работы":"Портфолио"}</a><span className={styles.eyebrow}>MULTUM AI / Creative Studio</span><h1 className={styles.pageTitle}>{collection?themeLabel(collection):"Все работы."}</h1><p className={styles.intro}>Визуальные истории, созданные с помощью искусственного интеллекта.</p></section>
 {!collection&&<section className={styles.section} aria-labelledby="collections-title"><h2 className={styles.title} id="collections-title">Коллекции</h2><div className={styles.collectionGrid}>{collections.map((c,i)=><a key={c.id} className={styles.collectionCard} href={"/portfolio/works/"+encodeURIComponent(c.id)+"/"}><ResponsiveImage sizes="(max-width: 650px) 46vw, (max-width: 1000px) 30vw, 23vw" src={c.cover.src} alt="" loading="lazy" decoding="async"/><div><span className={styles.index}>{String(i+1).padStart(2,"0")}</span><h3>{c.label}</h3><span aria-hidden="true">↗</span></div></a>)}</div></section>}
 <section className={styles.section+" "+styles.gallerySection} aria-labelledby="works-title"><header className={styles.directionHeader}><h2 className={styles.title} id="works-title">{collection?"Работы коллекции":"Все проекты"}</h2><span className={styles.index}>{visible.length} работ</span></header>
 {!collection&&<nav className={styles.galleryFilters} aria-label="Фильтр работ">{categories.filter(c=>c.id==="all"||cards.some(x=>x.category===c.id)).map(c=><button type="button" key={c.id} aria-pressed={filter===c.id} onClick={()=>setFilter(c.id)}>{c.label}</button>)}</nav>}
 <div className={styles.worksGrid}>{visible.map(c=><a key={c.src} className={styles.workCard} href={c.src} target="_blank" rel="noopener noreferrer" onClick={e=>open(e,c.src)} aria-label={"Открыть: "+c.title}><div className={styles.workImage}><ResponsiveImage sizes="(max-width: 650px) 46vw, (max-width: 1000px) 30vw, 23vw" src={c.src} alt={c.title} loading="lazy" decoding="async"/></div><div className={styles.workCaption}><div><h3>{c.title}</h3><small>{themeLabel(c.theme)}</small></div><span aria-hidden="true">↗</span></div></a>)}</div>
 {!visible.length&&<p className={styles.intro}>В этом направлении пока нет опубликованных работ.</p>}
 </section>
 <section className={styles.section+" "+styles.contact}><h2 className={styles.title}>Создавайте своё.</h2><div className={styles.copy}><p>Освойте инструменты, с которыми идея превращается в результат.</p><a className={styles.primary} href="/courses/">Выбрать направление</a></div></section>
 <dialog ref={dialog} className={styles.artDialog} aria-label={active?.title||"Просмотр работы"} onClose={()=>{setSelected(null);trigger.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1);}}}>
 {active&&<div className={styles.artViewer}><div className={styles.artMedia} onTouchStart={e=>{const t=e.touches[0];touch.current=t?{x:t.clientX,y:t.clientY}:null;}} onTouchCancel={()=>{touch.current=null;}} onTouchEnd={e=>{const s=touch.current,t=e.changedTouches[0];touch.current=null;if(s&&t&&Math.abs(t.clientX-s.x)>55&&Math.abs(t.clientX-s.x)>Math.abs(t.clientY-s.y)*1.5)move(t.clientX<s.x?1:-1);}}><img src={active.src} alt={active.title} decoding="async"/></div><aside className={styles.artInfo}><button type="button" className={styles.artClose} onClick={()=>dialog.current?.close()} aria-label="Закрыть просмотр" autoFocus>×</button><span className={styles.eyebrow}>MULTUM AI / {themeLabel(active.theme)}</span><h2 aria-live="polite">{active.title}</h2><a className={styles.textLink} href={active.src} target="_blank" rel="noopener noreferrer">Открыть оригинал ↗</a><div className={styles.artControls}><button type="button" disabled={visible.length<2} onClick={()=>move(-1)} aria-label="Предыдущая работа">←</button><span>{index+1} / {visible.length}</span><button type="button" disabled={visible.length<2} onClick={()=>move(1)} aria-label="Следующая работа">→</button></div></aside></div>}
 </dialog>
 </>;
}
