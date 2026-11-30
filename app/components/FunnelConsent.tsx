"use client";
import {useEffect,useState,useRef} from "react";
import styles from "./FunnelConsent.module.css";
import {METRICS_CONSENT_KEY,clearCommercialSession,recordCommercialPage} from "../data/commercial-events";
import {backendAllowed} from "../data/backend-policy";
const KEY=METRICS_CONSENT_KEY;
type EventName="page_home"|"page_courses"|"page_services"|"page_portfolio"|"page_about"|"builder_view"|"estimate_ready"|"assistant_open"|"assistant_match"|"demo_complete"|"recommendation_click"|"order_open"|"order_confirmed";

const ATTR_KEY="multum_order_attribution_consent_v1";
const ATTR_SESSION="multum_order_attribution_session_v1";
const UTM_KEYS=["utm_source","utm_medium","utm_campaign","utm_content","utm_term"] as const;
function captureAttribution(){
 try{
  if(localStorage.getItem(ATTR_KEY)!=="yes")return;
  const params=new URLSearchParams(location.search);
  const data:Record<string,string>={};
  for(const key of UTM_KEYS){const value=params.get(key);if(value&&/^[a-zA-Z0-9_-]{1,64}$/.test(value))data[key]=value.toLowerCase();}
  if(!Object.keys(data).length&&sessionStorage.getItem(ATTR_SESSION))return;
  if(/^\/[a-zA-Z0-9/_-]{0,150}$/.test(location.pathname))data.landing=location.pathname;
  sessionStorage.setItem(ATTR_SESSION,JSON.stringify(data));
 }catch{}
}
export function readOrderAttribution(){
 try{
  if(localStorage.getItem(ATTR_KEY)!=="yes")return undefined;
  captureAttribution();
  const saved:unknown=JSON.parse(sessionStorage.getItem(ATTR_SESSION)||"{}");
  if(!saved||typeof saved!=="object"||Array.isArray(saved))return undefined;
  const raw=saved as Record<string,unknown>,clean:Record<string,string>={};
  for(const key of UTM_KEYS){const value=raw[key];if(typeof value==="string"&&/^[a-zA-Z0-9_-]{1,64}$/.test(value))clean[key]=value.toLowerCase();}
  if(typeof raw.landing==="string"&&/^\/[a-zA-Z0-9/_-]{0,150}$/.test(raw.landing))clean.landing=raw.landing;
  return {...clean,consent:true};
 }catch{return undefined;}
}

const sent=new Set<EventName>();
export function recordEvent(event:EventName){
 try{
  if(!backendAllowed()||localStorage.getItem(KEY)!=="yes"||sent.has(event))return;
  sent.add(event);
  void fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/multum-funnel",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event}),keepalive:true,credentials:"omit",referrerPolicy:"no-referrer"}).catch(()=>{});
 }catch{}
}
function pageEvent(){
 recordCommercialPage();
 const path=location.pathname;
 const event=path.startsWith("/services")?"page_services":path.startsWith("/portfolio")?"page_portfolio":path.startsWith("/courses")?"page_courses":path.startsWith("/about")?"page_about":"page_home";
 if(!path.startsWith("/lab")&&!path.startsWith("/account")&&!path.startsWith("/faq"))recordEvent(event);
}
export default function FunnelConsent(){
 const [choice,setChoice]=useState("unknown");
 const [attributionChoice,setAttributionChoice]=useState("unset");
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{try{setChoice(localStorage.getItem(KEY)||"unset");setAttributionChoice(localStorage.getItem(ATTR_KEY)||"unset");captureAttribution();if(localStorage.getItem(KEY)!=="yes")clearCommercialSession();pageEvent();}catch{setChoice("unset");}},[]);
 function choose(value:string){try{localStorage.setItem(KEY,value);}catch{}setChoice(value);dialog.current?.close();if(value==="yes")pageEvent();else clearCommercialSession();}
 function chooseAttribution(value:string){try{localStorage.setItem(ATTR_KEY,value);if(value==="yes")captureAttribution();else sessionStorage.removeItem(ATTR_SESSION);}catch{}setAttributionChoice(value);}
 return <aside className={styles.privacy} aria-label="Конфиденциальность">
 <button className={styles.trigger} type="button" onClick={()=>dialog.current?.showModal()} aria-label="Настройки аналитики">Конфиденциальность</button>
 <dialog ref={dialog} className={styles.dialog} aria-labelledby="multum-privacy-title" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>
 <div><h2 id="multum-privacy-title">Настройки аналитики</h2><p>Разрешить отправку обезличенных счётчиков просмотров и действий? Мы не передаём в эту аналитику имя, контакты, текст запросов или содержимое заявок. Отказ не ограничивает функции сайта.</p><p>Текущий выбор: {choice==="yes"?"разрешено":choice==="no"?"не разрешено":"не выбрано"}.</p><div className={styles.actions}><button type="button" onClick={()=>choose("no")}>Не разрешать</button><button type="button" onClick={()=>choose("yes")}>Разрешить</button></div><h3>Источники заявок</h3><p>Отдельно разрешить сохранять рекламные UTM-метки и адрес страницы вместе с вашей заявкой, чтобы MULTUM мог оценить каналы привлечения? Отказ не влияет на отправку заявки. Метки сохраняются в текущей вкладке только после разрешения.</p><p>Текущий выбор: {attributionChoice==="yes"?"разрешено":attributionChoice==="no"?"не разрешено":"не выбрано"}.</p><div className={styles.actions}><button type="button" onClick={()=>chooseAttribution("no")}>Не разрешать UTM</button><button type="button" onClick={()=>chooseAttribution("yes")}>Разрешить UTM</button></div><button type="button" className={styles.close} onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button></div>
 </dialog></aside>;
}
