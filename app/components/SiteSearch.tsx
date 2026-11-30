"use client";
import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import styles from "./EditorialSearch.module.css";
import {courses,directions,programs} from "../data/courses";
import {serviceGroups} from "../data/services";
const entries=[
 {title:"Программы обучения",detail:"BASIC, ULTRA, индивидуальная программа",href:"/courses/",type:"Обучение"},
 {title:"О нас и наш подход",detail:"Философия MULTUM AI",href:"/about/",type:"Школа"},
 {title:"Портфолио",detail:"Работы, фото, коллекции",href:"/portfolio/works/",type:"Студия"},
 {title:"Подбор курса",detail:"По цели и бюджету",href:"/courses/advisor/",type:"Обучение"},
 {title:"MULTUM AI Lab",detail:"Карта направлений, конструктор промптов, словарь ИИ",href:"/lab/",type:"Обучение"},
 ...programs.map(p=>({title:p.name,detail:p.description+" · "+p.price+" ₽",href:"/courses/programs/"+p.theme+"/",type:"Программа"})),
 ...courses.map(c=>({title:c.name,detail:c.description+" · "+c.price,href:"/courses/course/"+c.theme+"/",type:"Курс"})),
 ...serviceGroups.flatMap(g=>[{title:g.title,detail:g.description,href:"/services/"+g.id+"/",type:"Направление"},...g.items.map(i=>({title:i.name,detail:i.scope+" · от "+i.price.toLocaleString("ru-RU")+" ₽",href:"/services/"+g.id+"/?q="+encodeURIComponent(i.name),type:"Услуга"}))])
];
export default function SiteSearch({className="site-nav__item site-nav__search"}:{className?:string}={}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),input=useRef<HTMLInputElement>(null),opener=useRef<HTMLElement|null>(null);
 const [q,setQ]=useState("");
 const [mounted,setMounted]=useState(false);
 useEffect(()=>setMounted(true),[]);
 const open=()=>{if(!dialog.current||dialog.current.open||document.querySelector("dialog[open]"))return;opener.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setQ("");dialog.current.showModal();requestAnimationFrame(()=>input.current?.focus());};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(!dialog.current?.open)open();}};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[]);
 const words=q.toLocaleLowerCase("ru").trim().split(/\s+/).filter(Boolean);
 const results=words.length?entries.filter(e=>words.every(w=>(e.title+" "+e.detail+" "+e.type).toLocaleLowerCase("ru").includes(w))).slice(0,12):entries.slice(0,4);
 return <><button ref={trigger} className={className||styles.trigger} type="button" aria-label="Поиск по сайту" onClick={e=>{e.stopPropagation();open();}}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.3 4.3"/></svg></button>{mounted&&createPortal(<dialog ref={dialog} className={styles.dialog} aria-label="Поиск по сайту" onClose={()=>{const target=opener.current;opener.current=null;if(target&&target!==document.body&&target.isConnected&&target.getClientRects().length)target.focus({preventScroll:true});else if(trigger.current?.getClientRects().length)trigger.current.focus({preventScroll:true});}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)dialog.current?.close();}}><div className={styles.top}><label htmlFor="multum-search-input">Найти в MULTUM</label><button type="button" onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button></div><input id="multum-search-input" ref={input} type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Например, мультфильм или дизайн" autoComplete="off"/><div className={styles.results} aria-live="polite">{results.length?results.map((e,i)=><a key={e.href+i} href={e.href} onClick={()=>dialog.current?.close()}><div><small>{e.type}</small><b>{e.title}</b><span>{e.detail}</span></div><i aria-hidden="true">↗</i></a>):<p>Ничего не найдено. Попробуйте другой запрос.</p>}</div></dialog>,document.body)}</>;
}
