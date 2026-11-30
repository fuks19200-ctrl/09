"use client";
import { useEffect,useRef,useState } from "react";
import styles from "./EditorialHome.module.css";
import ResponsiveImage from "./ResponsiveImage";
import RequestReceiptDownload from "./RequestReceiptDownload";
import PreviewFormNotice from "./PreviewFormNotice";
import {backendAllowed,useBackendAllowed} from "../data/backend-policy";
import type { CSSProperties, FormEvent } from "react";
import { serviceGroups } from "../data/services";
import ProjectLab from "./ProjectLab";
import type { ProjectDraft } from "./ProjectLab";
import {recordEvent,readOrderAttribution} from "./FunnelConsent";
import {commercialEvent} from "../data/commercial-events";
import { serviceExamples } from "../data/service-examples";
const rub=(price:number)=>new Intl.NumberFormat("ru-RU").format(price)+" ₽";
type Group=(typeof serviceGroups)[number];
type Item=Group["items"][number];
const collections=[
 {title:"Фото и дизайн",ids:["visual","design","marketplace","marketing","text"]},
 {title:"Видео и анимация",ids:["video","cartoons","series","greetings","audio"]},
 {title:"Технологии",ids:["web","bots","automation","3d","consult"]}
];
const priceOf=(g:Group)=>Math.min(...g.items.map(i=>i.price));
const findGroup=(id:string)=>serviceGroups.find(g=>g.id===id);
const readCategory=()=>{const hash=window.location.hash;const id=hash.startsWith("#service-")?hash.slice(9):"";return id==="all"||findGroup(id)?id:"landing";};
function ProductionOrderForm({item,groupId,draft}:{item:Item|null;groupId?:string;draft?:ProjectDraft}){
 const [state,setState]=useState<"idle"|"sending"|"success"|"error">("idle");
 const [message,setMessage]=useState("");
 const [receiptNumber,setReceiptNumber]=useState("");
 const requestId=useRef<string|null>(null);
 const submittedPayload=useRef<Record<string,unknown>|null>(null);
 const busy=useRef(false);
 const allowed=useBackendAllowed();
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!backendAllowed()||busy.current||state==="success")return;
  if(!submittedPayload.current){const values=new FormData(e.currentTarget);const payload=Object.fromEntries(values.entries());if(!requestId.current)requestId.current=crypto.randomUUID();submittedPayload.current={...payload,request_id:requestId.current,service:item?.name||String(values.get("service")||""),consent:values.get("consent")==="on"};}
  busy.current=true;setState("sending");setMessage("");
  try{
   const response=await fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/submit-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...submittedPayload.current,attribution:readOrderAttribution()}),signal:AbortSignal.timeout(30000)});
   const result=await response.json();
   if(!response.ok||!result.ok||!result.number)throw new Error(typeof result.error==="string"?result.error:"Не удалось отправить заявку.");
   setReceiptNumber(String(result.number));setMessage("Ваша заявка №"+result.number+" принята. Мы свяжемся с вами для согласования стоимости и сроков.");setState("success");recordEvent("order_confirmed");commercialEvent("application_response_confirmed",{properties:{kind:"service"},onceKey:String(requestId.current)});
  }catch(error){setMessage(error instanceof Error&&error.name!=="TimeoutError"&&error.name!=="TypeError"?error.message:"Не удалось подтвердить отправку. Попробуйте ещё раз.");setState("error");}
  finally{busy.current=false;}
 }
 const fieldStyle:CSSProperties={boxSizing:"border-box",width:"100%",padding:"10px 12px",border:"1px solid var(--multum-line)",borderRadius:"var(--shape-control)",minHeight:"var(--control-height)",background:"var(--multum-white)",color:"var(--multum-ink)",fontFamily:"inherit",fontSize:"var(--type-body)",fontWeight:"var(--weight-medium)",lineHeight:"var(--leading-body)"};
 const labelStyle:CSSProperties={display:"grid",gap:"var(--space-8)",fontSize:"var(--type-small)",fontWeight:"var(--weight-semibold)"};
 if(state==="success")return <div role="status" style={{padding:16,borderRadius:"var(--shape-panel)",background:"var(--multum-sage)",color:"var(--multum-ink)"}}><strong>Заявка принята</strong><p>{message}</p><RequestReceiptDownload number={receiptNumber} kind="service"/></div>;
 return <form method="post" onSubmit={submit} aria-busy={state==="sending"} style={{display:"grid",gap:"var(--space-24)",marginTop:16}}>
  <p>Заполните заявку. Мы свяжемся с вами лично. Отправка не означает оплату или подтверждение сроков.</p><PreviewFormNotice/>
  <fieldset disabled={!allowed||state==="sending"||state==="error"} style={{display:"grid",gap:"var(--space-16)",border:0,padding:0,margin:0,minWidth:0}}>
   <label style={labelStyle}>Ваше имя<input name="customer_name" required minLength={2} maxLength={100} autoComplete="name" style={fieldStyle}/></label>
   <label style={labelStyle}>Телефон или Telegram<input name="contact" required minLength={5} maxLength={150} placeholder="+7… или @username" style={fieldStyle}/></label>
   {!item&&<label style={labelStyle}>Услуга<select name="service" required defaultValue="" style={fieldStyle}><option value="" disabled>Выберите услугу</option>{serviceGroups.filter(g=>!groupId||g.id===groupId).map(g=><optgroup key={g.id} label={g.title}>{g.items.map(i=><option key={i.name} value={i.name}>{i.name} — от {rub(i.price)}</option>)}</optgroup>)}</select></label>}
   <label style={labelStyle}>Расскажите о проекте<textarea name="description" defaultValue={draft?.description||""} required minLength={10} maxLength={1500} rows={4} placeholder="Что нужно создать, для кого и в каком формате?" style={{...fieldStyle,resize:"vertical",minHeight:90}}/></label>
   <label style={labelStyle}>Желаемый бюджет (необязательно)<input name="budget" defaultValue={draft?.budget||""} maxLength={100} placeholder="Например, 15 000 ₽" style={fieldStyle}/></label>
   <label style={labelStyle}>Желаемый срок (необязательно)<input name="deadline" maxLength={100} placeholder="Например, до 15 декабря" style={fieldStyle}/></label>
   <div aria-hidden="true" style={{position:"absolute",left:-10000,width:1,height:1,overflow:"hidden"}}><input name="website" tabIndex={-1} autoComplete="off"/></div>
   <label style={{display:"flex",gap:8,alignItems:"flex-start",fontSize:"var(--type-small)",lineHeight:"var(--leading-body)"}}><input type="checkbox" name="consent" required style={{flexShrink:0,marginTop:3}}/><span>Согласен на обработку имени, контакта и сведений о проекте MULTUM AI для рассмотрения заявки и связи со мной, включая сохранение в Supabase и передачу администратору через Telegram. Не указывайте конфиденциальные сведения в описании.</span></label>
  </fieldset>
  {state==="error"&&<p>Повторная отправка использует исходные данные и тот же идентификатор заявки.</p>}
  <button type="submit" disabled={!allowed||state==="sending"} data-attention="V2" className={styles.primary} style={{width:"100%",justifyContent:"center"}}>{state==="sending"?"Отправляем…":"Отправить заявку"}</button>
  {state==="error"&&<p role="alert" style={{color:"var(--color-error)"}}>{message}</p>}
 </form>;
}

function ExampleGallery({group,onOrder}:{group:Group;onOrder:(item:Item,button:HTMLButtonElement)=>void}){
 const entries=(serviceExamples[group.id]||[]).flatMap(example=>{const item=group.items.find(s=>s.name===example.service);return item?[{example,item}]:[];});
 const illustrated=entries.filter(x=>x.example.image);
 const textOnly=entries.filter(x=>!x.example.image);
 if(!entries.length)return null;
 return <section aria-labelledby="service-ideas-title"><header className={styles.directionHeader}><div><span className={styles.eyebrow}>Варианты проекта</span><h2 className={styles.title} id="service-ideas-title">Что можно создать.</h2></div></header>
 {illustrated.length>0&&<><p className={styles.intro}>Визуальные концепции MULTUM — примеры возможного оформления, не отчёты о клиентских проектах.</p><div className={styles.exampleGrid}>{illustrated.map(({example,item})=><article key={example.title} className={styles.exampleItem}><ResponsiveImage sizes="(max-width: 767px) 90vw, 42vw" src={example.image} alt={example.title} loading="lazy" decoding="async"/><h3>{example.title}</h3><p>{item.scope}</p><p className={styles.examplePrice}>от {rub(item.price)}</p><button type="button" className={styles.secondary} onClick={e=>onOrder(item,e.currentTarget)} aria-label={"Обсудить идею: "+example.title}>Обсудить идею</button></article>)}</div></>}
 {textOnly.length>0&&<><p className={styles.intro}>Варианты результата и базовые объёмы из каталога услуг. Конкретные материалы и формат согласуем по брифу.</p><div className={styles.directionList}>{textOnly.map(({example,item})=><article key={example.title} className={styles.courseRow}><div><h3>{example.title}</h3><p>{item.scope}</p></div><div className={styles.courseAction}><strong>от {rub(item.price)}</strong><button type="button" className={styles.secondary} onClick={e=>onOrder(item,e.currentTarget)} aria-label={"Обсудить идею: "+example.title}>Обсудить идею</button></div></article>)}</div></>}
 </section>;
}

export default function ServicesCatalog({initialCategory="landing"}:{initialCategory?:string}){
 const [category,setCategory]=useState(initialCategory);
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
 function open(item:Item,button:HTMLButtonElement,prefill?:ProjectDraft){recordEvent("order_open");commercialEvent("application_started",{properties:{kind:"service"}});setDraft(prefill);opener.current=button;setRequestGroup(undefined);setSelected(item);setRequestOpen(true);}
 function openRequest(button:HTMLButtonElement,groupId?:string){recordEvent("order_open");commercialEvent("application_started",{properties:{kind:"service"}});setDraft(undefined);opener.current=button;setSelected(null);setRequestGroup(groupId);setRequestOpen(true);}
 useEffect(()=>{if(requestOpen&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[requestOpen]);
 return <div className={styles.serviceRoot}>
 {category==="landing"?<>
  <section className={styles.section+" "+styles.split+" "+styles.serviceHero} data-rhythm="attraction" data-grid="editorial"><div className={styles.copy}><span className={styles.eyebrow}>MULTUM — AI PRODUCTION</span><h1 className={styles.pageTitle} data-attention="V1">Создаём будущее вашего бизнеса с помощью AI.</h1><p>От креативного контента до комплексной автоматизации бизнеса.</p><div className={styles.actions}><button type="button" data-attention="V2" className={styles.primary} onClick={e=>openRequest(e.currentTarget)}>Обсудить проект</button><a className={styles.secondary} href="/services/project/">Рассчитать проект</a></div></div><figure className={styles.photo}><ResponsiveImage sizes="(max-width: 767px) 90vw, 42vw" src="/images/multum-portfolio-upload/multum-work-architecture-02.webp" alt="Архитектурный визуал MULTUM AI" fetchPriority="high" decoding="async"/></figure></section>
  <section className={styles.section} id="service-directions" data-rhythm="exploration"><header className={styles.directionHeader}><div><span className={styles.eyebrow}>Услуги</span><h2 className={styles.title}>Выберите направление.</h2></div><a className={styles.textLink} href="/services/all/">Весь прайс ↗</a></header>
  {collections.map(group=><div className={styles.serviceCategory} key={group.title}><h3>{group.title}</h3><div className={styles.directionList}>{serviceGroups.filter(g=>group.ids.includes(g.id)).map(g=><a key={g.id} className={styles.serviceRow} href={"/services/"+g.id+"/"}><div><h4>{g.title}</h4><p>{g.description}</p></div><strong>от {rub(priceOf(g))}</strong><span aria-hidden="true" className={styles.arrow}>↗</span></a>)}</div></div>)}</section>
  <section className={styles.section+" "+styles.split+" "+styles.subtle} data-rhythm="proof" data-grid="editorial"><figure className={styles.photo}><ResponsiveImage sizes="(max-width: 767px) 90vw, 42vw" src="/images/multum-portfolio-upload/multum-work-fashion-01.webp" alt="Пример визуальной работы MULTUM AI" loading="lazy" decoding="async"/></figure><div className={styles.copy}><span className={styles.eyebrow}>Портфолио</span><h2 className={styles.title}>От идеи до проекта.</h2><p>Посмотрите примеры работ, подберите решение и передайте бриф нашей команде.</p><div className={styles.actions}><a className={styles.primary} href="/portfolio/works/">Все работы</a><a className={styles.secondary} href="/services/project/">Рассчитать проект</a></div></div></section>
 </>:category==="project"?<>
  <div className={styles.pageIntro}><a className={styles.back} href="/services/">← Все направления</a><h1 className={styles.pageTitle}>Конструктор проекта</h1></div><section className={styles.section}><ProjectLab onRequest={open}/></section>
 </>:<>
  <section className={styles.pageIntro}><a className={styles.back} href="/services/">← Все направления</a><span className={styles.eyebrow}>MULTUM AI / Услуги и цены</span><h1 className={styles.pageTitle}>{active?active.title:"Все услуги"}</h1><p className={styles.intro}>{active?active.description:"Выберите услугу или найдите её по названию."}</p><p>Выберите нужный результат и базовый объём. После заявки команда уточнит стоимость и срок.</p>{active&&<div className={styles.purchase}><strong className={styles.price}>от {rub(priceOf(active))}</strong><a className={styles.textLink} href="/services/all/">Весь прайс ↗</a></div>}</section>
  <section className={styles.section}><div className={styles.serviceToolbar}><label>Поиск услуги<input value={query} onChange={e=>{setQuery(e.target.value);setLimit(8);}} placeholder="Название или задача"/></label><label>Сортировка<select value={sort} onChange={e=>{setSort(e.target.value);setLimit(8);}}><option value="asc">По возрастанию цены</option><option value="desc">По убыванию цены</option></select></label></div>
  <p className={styles.note} role="status">Показано {Math.min(limit,items.length)} из {items.length} услуг</p><div className={styles.directionList}>{items.slice(0,limit).map(item=><article key={item.id} className={styles.courseRow}><div>{!active&&<span className={styles.eyebrow}>{item.group}</span>}<h3>{item.name}</h3><p>{item.scope}</p></div><div className={styles.courseAction}><strong>от {rub(item.price)}</strong><button type="button" className={styles.primary} onClick={e=>open(item,e.currentTarget)} aria-label={"Заказать "+item.name}>Заказать</button></div></article>)}{!items.length&&<p className={styles.intro}>Ничего не найдено. Попробуйте другой запрос.</p>}</div>{items.length>limit&&<div className={styles.purchase}><button className={styles.secondary} type="button" onClick={()=>setLimit(n=>n+16)}>Показать ещё услуги</button></div>}
  <div className={styles.serviceTerms}><h2>Как формируется стоимость</h2><small className={styles.note}>Стартовые цены действуют для указанного базового объёма. Итоговая смета согласуется после брифа; сложность, правки, лицензии, подписки, API, хостинг и сторонние расходы могут оплачиваться отдельно. Возможность реализации и сроки подтверждаются до заказа.</small><a className={styles.textLink} href="/services/project/">Рассчитать предварительную смету ↗</a></div></section>
  {active&&<section className={styles.section}><ExampleGallery key={active.id} group={active} onOrder={open}/></section>}
 </>}
 <section className={styles.section+" "+styles.serviceProcess} data-rhythm="decision" aria-labelledby="service-process-title"><h2 className={styles.title} id="service-process-title">От задачи к проекту.</h2><ol><li><strong>01 / Выбор</strong><p>Выберите услугу и базовый объём или воспользуйтесь конструктором.</p></li><li><strong>02 / Заявка</strong><p>Опишите задачу, оставьте контакт. После отправки вы получите номер заявки.</p></li><li><strong>03 / Согласование</strong><p>Менеджер уточнит состав, стоимость и сроки. Онлайн-оплата не подключена.</p></li></ol><button type="button" className={styles.primary} data-attention="V2" onClick={e=>openRequest(e.currentTarget,active?.id)}>Обсудить проект</button></section>
  <dialog ref={dialog} className={styles.orderDialog} style={{maxHeight:"90dvh",overflowY:"auto"}} aria-label="Запрос на услугу" onClose={()=>{setRequestOpen(false);setSelected(null);setRequestGroup(undefined);opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>{requestOpen&&<div><button className={styles.orderClose} type="button" onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button><p className={styles.eyebrow}>MULTUM AI / PROJECT REQUEST</p><h2>{selected?.name||"Обсудить проект"}</h2>{selected&&<><p>{selected.scope}</p><strong>от {rub(selected.price)}</strong></>}<ProductionOrderForm item={selected} groupId={requestGroup} draft={draft}/></div>}</dialog>

 </div>;
}
