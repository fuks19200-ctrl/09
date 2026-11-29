"use client";
import {useEffect,useState} from "react";
const KEY="multum_metrics_consent_v1";
type EventName="page_home"|"page_courses"|"page_services"|"page_portfolio"|"page_about"|"builder_view"|"estimate_ready"|"assistant_open"|"assistant_match"|"demo_complete"|"recommendation_click"|"order_open"|"order_confirmed";
const sent=new Set<EventName>();
export function recordEvent(event:EventName){
 try{
  if(localStorage.getItem(KEY)!=="yes"||sent.has(event))return;
  sent.add(event);
  void fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/multum-funnel",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event}),keepalive:true,credentials:"omit",referrerPolicy:"no-referrer"}).catch(()=>{});
 }catch{}
}
function pageEvent(){
 const path=location.pathname;
 const event=path.startsWith("/services")?"page_services":path.startsWith("/portfolio")?"page_portfolio":path.startsWith("/courses")?"page_courses":path.startsWith("/about")?"page_about":"page_home";
 recordEvent(event);
}
export default function FunnelConsent(){
 const [choice,setChoice]=useState("unknown"),[expanded,setExpanded]=useState(false);
 useEffect(()=>{try{setChoice(localStorage.getItem(KEY)||"unset");pageEvent();}catch{setChoice("unset");}},[]);
 function choose(value:string){try{localStorage.setItem(KEY,value);}catch{}setChoice(value);setExpanded(false);if(value==="yes")pageEvent();}
 return <footer className="multum-privacy" data-header-theme="dark"><span>MULTUM AI</span><button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>Настройки аналитики</button>{(expanded||choice==="unset")&&<div className="multum-consent"><p>Разрешить отправку обезличенных счётчиков просмотров и действий? Мы не передаём в эту аналитику имя, контакты, текст запросов или содержимое заявок. Отказ не ограничивает функции сайта.</p><button type="button" onClick={()=>choose("no")}>Не разрешать</button><button type="button" onClick={()=>choose("yes")}>Разрешить</button></div>}</footer>;
}
