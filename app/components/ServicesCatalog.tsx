"use client";
import { useEffect,useRef,useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { serviceGroups } from "../data/services";
import ProjectLab from "./ProjectLab";
import type { ProjectDraft } from "./ProjectLab";
import {recordEvent} from "./FunnelConsent";
import { serviceExamples } from "../data/service-examples";
import type { ServiceExample } from "../data/service-examples";
const rub=(price:number)=>new Intl.NumberFormat("ru-RU").format(price)+" ₽";
type Group=(typeof serviceGroups)[number];
type Item=Group["items"][number];
type ExampleEntry={example:ServiceExample;item:Item};
function makeColumns(entries:ExampleEntry[]):ExampleEntry[][] {
 const columns:ExampleEntry[][]=[];let i=0;
 while(i<entries.length){const size=columns.length%3===1&&entries.length-i>=2?2:1;columns.push(entries.slice(i,i+size));i+=size;}
 return columns;
}
const Arrow=()=> <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>;
const asset=(slug:string)=>"/images/multum-portfolio-upload/multum-work-"+slug+".webp";
const collections=[
 {title:"Фото и дизайн",ids:["visual","design","marketplace","marketing","text"]},
 {title:"Видео и анимация",ids:["video","cartoons","series","greetings","audio"]},
 {title:"Технологии",ids:["web","bots","automation","3d","consult"]}
];
const imageFor:Record<string,string>={
 visual:asset("beauty-03"),design:asset("jewelry-01"),marketplace:asset("beauty-04"),marketing:asset("fashion-03"),text:asset("drinks-02"),
 video:asset("automotive-01"),cartoons:"/images/3d-dog.gif",series:asset("art-03"),greetings:asset("portrait-02"),audio:asset("electronics-02"),
 web:"/images/"+encodeURIComponent("Ноутбук с лендингом MULTUM.AI.png"),bots:"/images/"+encodeURIComponent("Творческое рабочее место с кодом.png"),automation:asset("art-02"),"3d":"/images/3d-tv.gif",consult:"/images/ai-design.webp"
};
const shortNames:Record<string,string>={visual:"Фото",design:"Дизайн",marketplace:"Маркетплейсы",marketing:"Маркетинг",text:"Тексты",video:"Видео",cartoons:"Мультфильмы",series:"Сериалы",greetings:"Поздравления",audio:"Аудио",web:"Сайты",bots:"AI-агенты",automation:"Автоматизация","3d":"3D / игры",consult:"Консалтинг"};
const priceOf=(g:Group)=>Math.min(...g.items.map(i=>i.price));
const findGroup=(id:string)=>serviceGroups.find(g=>g.id===id);
const readCategory=()=>{const hash=window.location.hash;const id=hash.startsWith("#service-")?hash.slice(9):"";return id==="all"||findGroup(id)?id:"landing";};
function ProductionOrderForm({item,groupId,draft}:{item:Item|null;groupId?:string;draft?:ProjectDraft}){
 const [state,setState]=useState<"idle"|"sending"|"success"|"error">("idle");
 const [message,setMessage]=useState("");
 const requestId=useRef<string|null>(null);
 const busy=useRef(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy.current)return;
  const values=new FormData(e.currentTarget);
  const payload=Object.fromEntries(values.entries());
  if(!requestId.current)requestId.current=crypto.randomUUID();
  busy.current=true;setState("sending");setMessage("");
  try{
   const response=await fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/submit-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,request_id:requestId.current,service:item?.name||String(values.get("service")||""),consent:values.get("consent")==="on"}),signal:AbortSignal.timeout(30000)});
   const result=await response.json();
   if(!response.ok||!result.ok)throw new Error(typeof result.error==="string"?result.error:"Не удалось отправить заявку.");
   setMessage("Ваша заявка №"+result.number+" принята. Мы свяжемся с вами для согласования стоимости и сроков.");setState("success");recordEvent("order_confirmed");
  }catch(error){setMessage(error instanceof Error&&error.name!=="TimeoutError"&&error.name!=="TypeError"?error.message:"Не удалось подтвердить отправку. Попробуйте ещё раз.");setState("error");}
  finally{busy.current=false;}
 }
 const fieldStyle:CSSProperties={boxSizing:"border-box",width:"100%",padding:"10px 12px",border:"1px solid #d0d0d0",borderRadius:10,background:"#fff",color:"#171717",font:"inherit"};
 const labelStyle:CSSProperties={display:"grid",gap:5,fontSize:14,fontWeight:600};
 if(state==="success")return <div role="status" style={{padding:16,borderRadius:12,background:"#e5f2e7",color:"#163e29"}}><strong>Заявка принята</strong><p>{message}</p></div>;
 return <form onSubmit={submit} style={{display:"grid",gap:12,marginTop:16}}>
  <p>Заполните заявку. Мы свяжемся с вами лично. Отправка не означает оплату или подтверждение сроков.</p>
  <fieldset disabled={state==="sending"} style={{display:"grid",gap:12,border:0,padding:0,margin:0,minWidth:0}}>
   <label style={labelStyle}>Ваше имя<input name="customer_name" required minLength={2} maxLength={100} autoComplete="name" style={fieldStyle}/></label>
   <label style={labelStyle}>Телефон или Telegram<input name="contact" required minLength={5} maxLength={150} placeholder="+7… или @username" style={fieldStyle}/></label>
   {!item&&<label style={labelStyle}>Услуга<select name="service" required defaultValue="" style={fieldStyle}><option value="" disabled>Выберите услугу</option>{serviceGroups.filter(g=>!groupId||g.id===groupId).map(g=><optgroup key={g.id} label={g.title}>{g.items.map(i=><option key={i.name} value={i.name}>{i.name} — от {rub(i.price)}</option>)}</optgroup>)}</select></label>}
   <label style={labelStyle}>Расскажите о проекте<textarea name="description" defaultValue={draft?.description||""} required minLength={10} maxLength={1500} rows={4} placeholder="Что нужно создать, для кого и в каком формате?" style={{...fieldStyle,resize:"vertical",minHeight:90}}/></label>
   <label style={labelStyle}>Желаемый бюджет (необязательно)<input name="budget" defaultValue={draft?.budget||""} maxLength={100} placeholder="Например, 15 000 ₽" style={fieldStyle}/></label>
   <label style={labelStyle}>Желаемый срок (необязательно)<input name="deadline" maxLength={100} placeholder="Например, до 15 декабря" style={fieldStyle}/></label>
   <div aria-hidden="true" style={{position:"absolute",left:-10000,width:1,height:1,overflow:"hidden"}}><input name="website" tabIndex={-1} autoComplete="off"/></div>
   <label style={{display:"flex",gap:8,alignItems:"flex-start",fontSize:12,lineHeight:1.5}}><input type="checkbox" name="consent" required style={{flexShrink:0,marginTop:3}}/><span>Согласен на обработку имени, контакта и сведений о проекте MULTUM AI для рассмотрения заявки и связи со мной, включая сохранение в Supabase и передачу администратору через Telegram. Не указывайте конфиденциальные сведения в описании.</span></label>
   <button type="submit" data-glass="orange" className="portfolio-live-cta" style={{width:"100%",justifyContent:"center"}}>{state==="sending"?"Отправляем…":"Отправить заявку"}</button>
  </fieldset>
  {state==="error"&&<p role="alert" style={{color:"#9b251b"}}>{message}</p>}
 </form>;
}

function ExampleGallery({group,onOrder}:{group:Group;onOrder:(item:Item,button:HTMLButtonElement)=>void}){
 const columns=makeColumns((serviceExamples[group.id]||[]).flatMap(example=>{const item=group.items.find(s=>s.name===example.service);return item?[{example,item}]:[];}));
 const track=useRef<HTMLDivElement>(null);
 const [edges,setEdges]=useState({prev:false,next:false});
 useEffect(()=>{const node=track.current;if(!node)return;node.scrollLeft=0;const sync=()=>{const prev=node.scrollLeft>2,next=node.scrollLeft+node.clientWidth<node.scrollWidth-2;setEdges(old=>old.prev===prev&&old.next===next?old:{prev,next});};sync();node.addEventListener("scroll",sync,{passive:true});const observer=new ResizeObserver(sync);observer.observe(node);return()=>{node.removeEventListener("scroll",sync);observer.disconnect();};},[group.id]);
 function slide(direction:number){const node=track.current;if(!node)return;const max=Math.max(0,node.scrollWidth-node.clientWidth);const origin=node.getBoundingClientRect().left+node.clientLeft;const stops=[0,...Array.from(node.querySelectorAll<HTMLElement>(".studio-example-column")).map(col=>Math.max(0,Math.min(max,col.getBoundingClientRect().left-origin+node.scrollLeft))),max].sort((a,b)=>a-b);const x=node.scrollLeft;const target=direction>0?stops.find(stop=>stop>x+3):stops.slice().reverse().find(stop=>stop<x-3);node.scrollTo({left:target??(direction>0?max:0),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
 if(!columns.length)return null;
 return <section className="studio-gallery" aria-label="Что можно создать"><div className="studio-section-head"><div><p className="studio-kicker">CREATIVE POSSIBILITIES</p><h2>Что можно <em>создать.</em></h2></div>{(edges.prev||edges.next)&&<div className="studio-gallery-nav"><button type="button" disabled={!edges.prev} onClick={()=>slide(-1)} aria-label="Предыдущие идеи">←</button><button type="button" disabled={!edges.next} onClick={()=>slide(1)} aria-label="Следующие идеи">→</button></div>}</div><p className="studio-section-description">Выберите идею для своего проекта. Фотографии — визуальные концепции.</p><div className="studio-example-rail" style={{"--columns":Math.max(1,columns.length)} as CSSProperties} ref={track} tabIndex={0} role="region" aria-label="Галерея идей, горизонтальная прокрутка" onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();slide(e.key==="ArrowLeft"?-1:1);}}}>{columns.map((column,i)=><div className="studio-example-column" data-stack={column.length===2?"true":"false"} key={column[0].example.title}>{column.map(({example,item},j)=><button key={example.title} type="button" className="studio-example" data-photo={example.image?"true":"false"} data-tone={(i+j)%3} onClick={e=>onOrder(item,e.currentTarget)}>{example.image?<img src={example.image} alt="" loading="lazy" decoding="async"/>:<span className="studio-example-label">MULTUM / {group.title}</span>}<span className="studio-round-arrow"><Arrow/></span><span className="studio-example-copy"><b>{example.title}</b><small>от {rub(item.price)}</small></span></button>)}</div>)}</div></section>;
}

function ExpandableServiceGallery({onRequest,onSelect}:{onRequest:(button:HTMLButtonElement,groupId?:string)=>void;onSelect:(id:string)=>void}){
 const [groupIndex,setGroupIndex]=useState(0);
 const [expanded,setExpanded]=useState("visual");
 const groups=collections[groupIndex].ids.flatMap(id=>{const group=findGroup(id);return group?[group]:[];});
 return <section id="service-directions" className="studio-directory" aria-labelledby="studio-directory-title">
 <div className="studio-section-head"><div><p className="studio-kicker">01 / SERVICES</p><h2 id="studio-directory-title">Выберите, что <em>создать.</em></h2></div><a className="studio-secondary" href="/services/all/">Весь прайс <Arrow/></a></div>
 <div className="studio-accordion-tabs" role="group" aria-label="Группы услуг">{collections.map((c,i)=><button key={c.title} type="button" aria-pressed={i===groupIndex} onClick={()=>{setGroupIndex(i);setExpanded(c.ids[0]);onSelect(c.ids[0]);}}>{c.title}</button>)}</div>
 <div className="studio-accordion" aria-label="Раскрывающиеся направления">{groups.map((g,i)=>{const active=expanded===g.id;return <article key={g.id} className="studio-accordion-card" data-light-surface data-active={active?"true":"false"} onPointerEnter={e=>{if(e.pointerType==="mouse"&&window.matchMedia("(hover: hover) and (pointer: fine)").matches&&!e.currentTarget.parentElement?.contains(document.activeElement))setExpanded(g.id);}}><img src={imageFor[g.id]} alt="" loading="lazy" decoding="async"/><button type="button" className="studio-accordion-trigger" id={"studio-trigger-"+g.id} aria-label={g.title} aria-expanded={active} aria-controls={"studio-panel-"+g.id} onClick={()=>{setExpanded(g.id);onSelect(g.id);}} onFocus={()=>{setExpanded(g.id);onSelect(g.id);}} onKeyDown={e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key))return;e.preventDefault();const next=e.key==="Home"?0:e.key==="End"?groups.length-1:(i+(e.key==="ArrowRight"||e.key==="ArrowDown"?1:groups.length-1))%groups.length;document.getElementById("studio-trigger-"+groups[next].id)?.focus();}}><span className="studio-accordion-number">0{i+1}</span><span className="studio-accordion-short">{shortNames[g.id]}</span><span className="studio-accordion-plus" aria-hidden="true">{active?"●":"+"}</span></button><div id={"studio-panel-"+g.id} className="studio-accordion-content" hidden={!active}><p>AI PRODUCTION / {String(i+1).padStart(2,"0")}</p><h3>{g.title}</h3><span>{g.description}</span><strong>от {rub(priceOf(g))}</strong><div className="studio-accordion-actions"><a href={"/services/"+g.id+"/"} className="studio-secondary">Подробнее <Arrow/></a><button type="button" className="studio-primary" onClick={e=>onRequest(e.currentTarget,g.id)}>Заказать <Arrow/></button></div></div></article>;})}</div>
 </section>;
}
function BusinessDemo(){
 const steps=[["Заявка клиента","Клиент отправляет запрос на сайте."],["AI-агент","Извлекает данные и определяет тему обращения."],["CRM","Сохраняет заявку и назначает статус."],["Менеджер","Получает уведомление и продолжает работу."]];
 const [step,setStep]=useState(0);
 return <section className="studio-business"><article className="studio-business-problem"><p className="studio-kicker">04 / БИЗНЕС-ЗАДАЧИ</p><h2>Время уходит<br/>на <em>рутину.</em></h2><p>Повторяющиеся операции, ручная обработка заявок, перенос данных и ожидание ответов.</p><div className="studio-routine"><span>Заявки</span><span>Документы</span><span>Отчёты</span><span>Переписки</span></div><a className="studio-secondary" href="/services/automation/">Автоматизация <Arrow/></a></article><article className="studio-business-demo"><p className="studio-kicker">ДЕМОНСТРАЦИОННЫЙ СЦЕНАРИЙ</p><h2>Как работает AI-агент.</h2><div className="studio-demo-tabs">{steps.map(([title],i)=><button key={title} type="button" aria-pressed={step===i} onClick={()=>setStep(i)}>{String(i+1).padStart(2,"0")}<span>{title}</span></button>)}</div><div className="studio-demo-result" aria-live="polite"><small>ШАГ {step+1}</small><h3>{steps[step][0]}</h3><p>{steps[step][1]}</p></div><button className="studio-demo-next" type="button" onClick={()=>setStep(i=>(i+1)%steps.length)}>{step===steps.length-1?"Начать сначала":"Следующий шаг"} <Arrow/></button></article></section>;
}
function Capabilities(){
 const tiles=[["visual","Генерация контента","Фотография и визуальные концепции"],["automation","Автоматизация","Меньше повторяющихся операций"],["bots","AI-агенты и боты","Интеллектуальные помощники"],["web","Цифровые продукты","Сайты, сервисы и платформы"],["marketing","Рекламные креативы","Материалы для продвижения"],["consult","Внедрение AI","Инструменты под вашу задачу"]];
 return <section className="studio-capabilities" data-header-theme="dark"><p className="studio-kicker">03 / AI ДЛЯ БИЗНЕСА</p><h2>Технологии, которые<br/>работают <em>на вас.</em></h2><div className="studio-cap-grid">{tiles.map(([id,title,desc],i)=><a href={"/services/"+id+"/"} key={id}><span className="studio-cap-index">0{i+1}</span><Arrow/><h3>{title}</h3><p>{desc}</p></a>)}</div></section>;
}
function Workflow(){
 return <section className="studio-workflow" data-header-theme="dark"><div className="studio-section-head"><div><p className="studio-kicker">05 / ПРОЦЕСС</p><h2>Как мы работаем.</h2></div></div><div className="studio-workflow-grid">{[["01","Изучаем задачу","Цели, аудитория, исходные материалы."],["02","Разрабатываем концепцию","Согласовываем формат, стоимость и сроки."],["03","Создаём продукт","Работаем по согласованному брифу."],["04","Передаём результат","Готовые материалы и согласованные правки."]].map(([n,title,desc])=><article key={n} className="signature-process-card"><span aria-hidden="true">{n}.</span><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div></section>;
}
function Industries(){
 const audiences=[["Бренды и магазины","Визуалы, реклама, карточки товаров."],["Предприниматели и бизнес","Автоматизация, CRM и AI-агенты."],["Блогеры и эксперты","Видео, контент и персональные проекты."],["Агентства и команды","Креативные концепции и продакшн."],["Стартапы и образование","Сайты, платформы и цифровые продукты."]];
 const [index,setIndex]=useState(0);
 return <section className="studio-industries" data-header-theme="dark"><div><p className="studio-kicker">06 / ДЛЯ КОГО</p><h2>Разные задачи.<br/>Один подход.</h2><p aria-live="polite">{audiences[index][1]}</p></div><div className="studio-industry-list">{audiences.map(([title],i)=><button type="button" key={title} aria-pressed={index===i} onClick={()=>setIndex(i)}>{title}<Arrow/></button>)}</div></section>;
}

export default function ServicesCatalog({initialCategory="landing"}:{initialCategory?:string}){
 const [category,setCategory]=useState(initialCategory);
 const [galleryGroup,setGalleryGroup]=useState("visual");
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState("asc");
 const [limit,setLimit]=useState(8);
 const [selected,setSelected]=useState<Item|null>(null);
 const [requestOpen,setRequestOpen]=useState(false);
 const [draft,setDraft]=useState<ProjectDraft|undefined>();
 const [requestGroup,setRequestGroup]=useState<string|undefined>();
 const dialog=useRef<HTMLDialogElement>(null);
 const opener=useRef<HTMLButtonElement|null>(null);
 const active=findGroup(category);
 const normal=query.trim().toLocaleLowerCase("ru");
 const items=serviceGroups.flatMap(group=>group.items.map(item=>({...item,group:group.title,id:group.id+"-"+item.name,category:group.id}))).filter(item=>(category==="all"||item.category===category)&&(!normal||(item.name+" "+item.scope+" "+item.group).toLocaleLowerCase("ru").includes(normal))).sort((a,b)=>sort==="asc"?a.price-b.price:b.price-a.price);
 useEffect(()=>{const sync=()=>{setCategory(initialCategory==="landing"?readCategory():initialCategory);setQuery("");setLimit(8);};setCategory(initialCategory==="landing"?readCategory():initialCategory);setQuery(new URLSearchParams(window.location.search).get("q")||"");window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[initialCategory]);
 useEffect(()=>{const frame=requestAnimationFrame(()=>{if(initialCategory==="landing"&&category!=="landing")window.scrollTo({top:0,behavior:"auto"});else if(initialCategory==="landing"&&["#service-directions","#project-lab"].includes(window.location.hash))document.getElementById(window.location.hash.slice(1))?.scrollIntoView({block:"start",behavior:"auto"});});return()=>cancelAnimationFrame(frame);},[category,initialCategory]);
 function open(item:Item,button:HTMLButtonElement,prefill?:ProjectDraft){recordEvent("order_open");setDraft(prefill);opener.current=button;setRequestGroup(undefined);setSelected(item);setRequestOpen(true);}
 function openRequest(button:HTMLButtonElement,groupId?:string){recordEvent("order_open");setDraft(undefined);opener.current=button;setSelected(null);setRequestGroup(groupId);setRequestOpen(true);}
 useEffect(()=>{if(requestOpen&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[requestOpen]);
 const gallery=active||findGroup(galleryGroup);
 return <div className="studio-shell">
 {category==="landing"?<>
 <header className="studio-cinema" data-header-theme="dark" data-signature-depth="hero"><div className="studio-cinema-visual" aria-hidden="true"><img src={asset("art-02")} alt="" fetchPriority="high" decoding="async"/></div><div className="studio-cinema-copy"><p className="studio-kicker"><i/> MULTUM — AI PRODUCTION</p><h1>СОЗДАЁМ<br/>БУДУЩЕЕ<br/><span className="studio-cinema-businessline">ВАШЕГО БИЗНЕСА</span><span className="studio-cinema-accent">С ПОМОЩЬЮ AI.</span></h1><p>От креативного контента до комплексной автоматизации бизнеса.</p><div className="studio-actions"><button type="button" className="studio-primary" onClick={e=>openRequest(e.currentTarget)}>Обсудить проект <Arrow/></button><a className="studio-cinema-secondary" href="/services/project/">Рассчитать проект <Arrow/></a></div></div><div className="studio-value-strip">{[["01","Креативные AI-решения","Контент, визуалы, анимация"],["02","Автоматизация процессов","AI-агенты и интеграции"],["03","Цифровые продукты","Сайты и платформы"]].map(([n,title,desc])=><div key={n}><span>{n}</span><div><b>{title}</b><small>{desc}</small></div></div>)}</div></header>
 <ExpandableServiceGallery onRequest={openRequest} onSelect={setGalleryGroup}/>
 <section className="unified-cta-section"><div><h2>От идеи до проекта.</h2><p>Подберите решение, оцените бюджет и передайте готовый бриф нашей команде.</p></div><a className="studio-primary" href="/services/project/">Рассчитать проект <Arrow/></a></section>
 {gallery&&<div className="studio-linked-gallery"><div className="studio-gallery-context"><span>Примеры выбранного направления: <b>{gallery.title}</b></span><button type="button" onClick={()=>{const el=document.getElementById("service-directions");el?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}}>Выбрать другое направление</button></div>{(serviceExamples[gallery.id]||[]).some(example=>gallery.items.some(item=>item.name===example.service))?<ExampleGallery key={gallery.id} group={gallery} onOrder={open}/>:<p className="studio-gallery-empty">Для этого направления уточним примеры и формат проекта при обсуждении. <a href={"/services/"+gallery.id+"/"}>Смотреть услуги и цены ↗</a></p>}</div>}
 <div className="studio-portfolio-link"><a className="studio-secondary" href="/portfolio/works/">Смотреть всё портфолио <Arrow/></a></div>
 <Capabilities/><BusinessDemo/><Workflow/><Industries/>
 </>:category==="project"?<><div className="studio-detail-top"><a className="studio-back" href="/services/">← Все направления</a></div><ProjectLab onRequest={open}/></>:<>
 <section className="studio-detail" aria-labelledby="studio-price-title"><div className="studio-detail-top"><a href="/services/" className="studio-back">← Все направления</a>{category!=="all"&&<a href="#service-all" className="studio-secondary">Весь прайс <Arrow/></a>}</div><div className="studio-detail-head" data-themed={active&&imageFor[active.id]?"true":"false"}><div><p className="studio-kicker">MULTUM AI / УСЛУГИ И ЦЕНЫ</p><h1 id="studio-price-title">{active?active.title:"Все услуги"}</h1><p>{active?active.description:"Выберите услугу или найдите её по названию."}</p></div>{active&&<div className="studio-detail-price"><small>Стоимость от</small><strong>{rub(priceOf(active))}</strong></div>}{active&&imageFor[active.id]&&<div className="signature-service-art"><img src={imageFor[active.id]} alt="" decoding="async"/></div>}</div>
 <div className="studio-price-panel"><div className="studio-toolbar"><label><span>Поиск услуги</span><input value={query} onChange={e=>{setQuery(e.target.value);setLimit(8);}} placeholder="Название или задача"/></label><label><span>Сортировка</span><select value={sort} onChange={e=>{setSort(e.target.value);setLimit(8);}}><option value="asc">По возрастанию цены</option><option value="desc">По убыванию цены</option></select></label></div>
 <div className="studio-price-table">{items.slice(0,limit).map(item=><article key={item.id} className="studio-price-row"><div>{!active&&<small className="studio-row-category">{item.group}</small>}<h3>{item.name}</h3><p>{item.scope}</p></div><div className="studio-price-action"><strong>от {rub(item.price)}</strong><button type="button" className="studio-order-button" onClick={e=>open(item,e.currentTarget)} aria-label={"Заказать "+item.name}>Заказать <Arrow/></button></div></article>)}{!items.length&&<p className="studio-empty">Ничего не найдено. Попробуйте другой запрос.</p>}</div>{items.length>limit&&<button className="studio-more" type="button" onClick={()=>setLimit(n=>n+16)}>Показать ещё услуги ↓</button>}<p className="studio-note">Стартовые цены действуют для указанного базового объёма. Итоговая смета согласуется после брифа; сложность, правки, лицензии, подписки, API, хостинг и сторонние расходы могут оплачиваться отдельно. Возможность реализации и сроки подтверждаются до заказа.</p></div></section>
 {active&&<ExampleGallery key={active.id} group={active} onOrder={open}/>}
 </>}
 <footer className="studio-final" data-header-theme="dark"><div><p className="studio-kicker">07 / LET’S CREATE</p><h2>ДАВАЙТЕ СОЗДАДИМ<br/>ЧТО-ТО БОЛЬШЕЕ.</h2><p>Расскажите о проекте — обсудим формат, стоимость и сроки.</p></div><button type="button" className="studio-primary" onClick={e=>openRequest(e.currentTarget,active?.id)}>Обсудить проект <Arrow/></button></footer>
  <dialog ref={dialog} className="services-order-dialog" style={{maxHeight:"90dvh",overflowY:"auto"}} aria-label="Запрос на услугу" onClose={()=>{setRequestOpen(false);setSelected(null);setRequestGroup(undefined);opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>{requestOpen&&<div><button className="services-order-close" type="button" data-glass="white" onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button><p className="portfolio-gallery-kicker">MULTUM AI / PROJECT REQUEST</p><h2>{selected?.name||"Обсудить проект"}</h2>{selected&&<><p>{selected.scope}</p><strong>от {rub(selected.price)}</strong></>}<ProductionOrderForm item={selected} groupId={requestGroup} draft={draft}/></div>}</dialog>

 </div>;
}
