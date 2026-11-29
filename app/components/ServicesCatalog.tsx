"use client";
import { useEffect,useRef,useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { serviceGroups } from "../data/services";
import { serviceExamples } from "../data/service-examples";
import type { ServiceExample } from "../data/service-examples";
import { contact } from "../data/courses";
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
const covers=[
 {id:"visual",title:"AI-фотография",line:"Контент, который хочется рассматривать",photo:asset("beauty-03"),tone:"photo"},
 {id:"video",title:"Видео и реклама",line:"Ролики, клипы, монтаж",photo:asset("automotive-01"),tone:"photo"},
 {id:"cartoons",title:"Мультфильмы",line:"Персонажи и авторские истории",word:"2D / 3D",tone:"peach"},
 {id:"greetings",title:"Видеопоздравления",line:"Личные истории и важные события",word:"Для вас",tone:"cream"},
 {id:"web",title:"Сайты и приложения",line:"От лендинга до платформы",word:"WEB",tone:"green"},
 {id:"bots",title:"AI-агенты и боты",line:"Ассистенты и автоматизация продаж",word:"AI",tone:"sage"},
 {id:"design",title:"Дизайн и брендинг",line:"Визуальная идентичность",photo:asset("jewelry-01"),tone:"photo"},
 {id:"series",title:"Сериалы и фильмы",line:"От сценария до готовой серии",word:"STORY",tone:"ink"}
] as const;
const featuredIds=new Set<string>(covers.map(c=>c.id));
const priceOf=(g:Group)=>Math.min(...g.items.map(i=>i.price));
const findGroup=(id:string)=>serviceGroups.find(g=>g.id===id);
const readCategory=()=>{const hash=window.location.hash;const id=hash.startsWith("#service-")?hash.slice(9):"";return id==="all"||findGroup(id)?id:"landing";};
function ProductionOrderForm({item}:{item:Item}){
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
   const response=await fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/submit-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,request_id:requestId.current,service:item.name,consent:values.get("consent")==="on"}),signal:AbortSignal.timeout(30000)});
   const result=await response.json();
   if(!response.ok||!result.ok)throw new Error(typeof result.error==="string"?result.error:"Не удалось отправить заявку.");
   setMessage("Ваша заявка №"+result.number+" принята. Мы свяжемся с вами для согласования стоимости и сроков.");setState("success");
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
   <label style={labelStyle}>Расскажите о проекте<textarea name="description" required minLength={10} maxLength={1500} rows={4} placeholder="Что нужно создать, для кого и в каком формате?" style={{...fieldStyle,resize:"vertical",minHeight:90}}/></label>
   <label style={labelStyle}>Желаемый бюджет (необязательно)<input name="budget" maxLength={100} placeholder="Например, 15 000 ₽" style={fieldStyle}/></label>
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
export default function ServicesCatalog(){
 const [category,setCategory]=useState("landing");
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState("asc");
 const [limit,setLimit]=useState(8);
 const [selected,setSelected]=useState<Item|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const opener=useRef<HTMLButtonElement|null>(null);
 const active=findGroup(category);
 const normal=query.trim().toLocaleLowerCase("ru");
 const items=serviceGroups.flatMap(group=>group.items.map(item=>({...item,group:group.title,id:group.id+"-"+item.name,category:group.id}))).filter(item=>(category==="all"||item.category===category)&&(!normal||(item.name+" "+item.scope+" "+item.group).toLocaleLowerCase("ru").includes(normal))).sort((a,b)=>sort==="asc"?a.price-b.price:b.price-a.price);
 useEffect(()=>{const sync=()=>{setCategory(readCategory());setQuery("");setLimit(8);};sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[]);
 useEffect(()=>{const frame=requestAnimationFrame(()=>{if(category!=="landing")window.scrollTo({top:0,behavior:"instant"});else if(window.location.hash==="#service-directions")document.getElementById("service-directions")?.scrollIntoView({block:"start",behavior:"instant"});});return()=>cancelAnimationFrame(frame);},[category]);
 function open(item:Item,button:HTMLButtonElement){opener.current=button;setSelected(item);}
 useEffect(()=>{if(selected&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[selected]);
 const gallery=active||findGroup("visual");
 return <div className="studio-shell">
 {category==="landing"?<>
 <header className="studio-hero"><div className="studio-hero-copy"><p className="studio-kicker"><i/> MULTUM AI / CREATIVE STUDIO</p><h1>Создаём то,<br/>что раньше<br/>казалось <em>невозможным.</em></h1><p className="studio-hero-description">AI-фотография, видео, мультфильмы и цифровые продукты. От идеи до готовой работы — для брендов и личных проектов.</p><div className="studio-actions"><a className="studio-primary" href="#service-directions">Выбрать услугу <Arrow/></a><a className="studio-secondary" href="/portfolio/#all-projects">Наши работы <Arrow/></a></div><p className="studio-start-price">Услуги от <b>{rub(Math.min(...serviceGroups.map(priceOf)))}</b></p></div><figure className="studio-hero-art"><img src={asset("fashion-03")} alt="Визуальная концепция MULTUM AI: fashion-кампания в архитектурной локации" fetchPriority="high" decoding="async"/><figcaption><span>ART DIRECTION / AI VISUAL</span><span>MULTUM STUDIO</span></figcaption></figure></header>
 <section id="service-directions" className="studio-directory" aria-labelledby="studio-directory-title"><div className="studio-section-head"><div><p className="studio-kicker">SERVICES</p><h2 id="studio-directory-title">Выберите, что <em>создать.</em></h2></div><a className="studio-secondary" href="#service-all">Весь прайс <Arrow/></a></div><div className="studio-feature-grid">{covers.map(cover=>{const g=findGroup(cover.id);if(!g)return null;return <a href={"#service-"+g.id} key={g.id} className="studio-feature" data-tone={cover.tone}>{'photo' in cover&&<img src={cover.photo} alt="" loading="lazy" decoding="async"/>}{'word' in cover&&<span className="studio-feature-word" aria-hidden="true">{cover.word}</span>}<span className="studio-round-arrow"><Arrow/></span><span className="studio-feature-copy"><b>{cover.title}</b><small>{cover.line}</small><span>от {rub(priceOf(g))}</span></span></a>;})}</div>
 <details className="studio-other"><summary>Другие направления <span aria-hidden="true">+</span></summary><div className="studio-other-grid">{serviceGroups.filter(g=>!featuredIds.has(g.id)).map(g=><a href={"#service-"+g.id} key={g.id}><span><b>{g.title}</b><small>от {rub(priceOf(g))}</small></span><Arrow/></a>)}</div></details></section>
 {gallery&&<ExampleGallery key="landing-gallery" group={gallery} onOrder={open}/>}
 <section className="studio-process"><div><p className="studio-kicker">PROCESS</p><h2>От идеи до результата.</h2></div><div className="studio-steps">{[["01","Обсуждаем задачу"],["02","Согласовываем смету"],["03","Создаём проект"]].map(([n,title])=><div key={n}><span>{n}</span><b>{title}</b></div>)}</div></section>
 </>:<>
 <section className="studio-detail" aria-labelledby="studio-price-title"><div className="studio-detail-top"><a href="#service-directions" className="studio-back">← Все направления</a>{category!=="all"&&<a href="#service-all" className="studio-secondary">Весь прайс <Arrow/></a>}</div><div className="studio-detail-head"><div><p className="studio-kicker">MULTUM AI / УСЛУГИ И ЦЕНЫ</p><h1 id="studio-price-title">{active?active.title:"Все услуги"}</h1><p>{active?active.description:"Выберите услугу или найдите её по названию."}</p></div>{active&&<div className="studio-detail-price"><small>Стоимость от</small><strong>{rub(priceOf(active))}</strong></div>}</div>
 <div className="studio-price-panel"><div className="studio-toolbar"><label><span>Поиск услуги</span><input value={query} onChange={e=>{setQuery(e.target.value);setLimit(8);}} placeholder="Название или задача"/></label><label><span>Сортировка</span><select value={sort} onChange={e=>{setSort(e.target.value);setLimit(8);}}><option value="asc">По возрастанию цены</option><option value="desc">По убыванию цены</option></select></label></div>
 <div className="studio-price-table">{items.slice(0,limit).map(item=><article key={item.id} className="studio-price-row"><div>{!active&&<small className="studio-row-category">{item.group}</small>}<h3>{item.name}</h3><p>{item.scope}</p></div><div className="studio-price-action"><strong>от {rub(item.price)}</strong><button type="button" className="studio-order-button" onClick={e=>open(item,e.currentTarget)} aria-label={"Заказать "+item.name}>Заказать <Arrow/></button></div></article>)}{!items.length&&<p className="studio-empty">Ничего не найдено. Попробуйте другой запрос.</p>}</div>{items.length>limit&&<button className="studio-more" type="button" onClick={()=>setLimit(n=>n+16)}>Показать ещё услуги ↓</button>}<p className="studio-note">Стартовые цены действуют для указанного базового объёма. Итоговая смета согласуется после брифа; сложность, правки, лицензии, подписки, API, хостинг и сторонние расходы могут оплачиваться отдельно. Возможность реализации и сроки подтверждаются до заказа.</p></div></section>
 {active&&<ExampleGallery key={active.id} group={active} onOrder={open}/>}
 </>}
 <footer className="studio-final"><div><p className="studio-kicker">LET’S CREATE</p><h2>У вас есть идея.<br/>Давайте её реализуем.</h2><p>Расскажите о проекте — обсудим формат, стоимость и сроки.</p></div><a className="studio-primary" href={contact} target="_blank" rel="noopener noreferrer">Обсудить проект <Arrow/></a></footer>
  <dialog ref={dialog} className="services-order-dialog" style={{maxHeight:"90dvh",overflowY:"auto"}} aria-label="Запрос на услугу" onClose={()=>{setSelected(null);opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>{selected&&<div><button className="services-order-close" type="button" data-glass="white" onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button><p className="portfolio-gallery-kicker">MULTUM AI / PROJECT REQUEST</p><h2>{selected.name}</h2><p>{selected.scope}</p><strong>от {rub(selected.price)}</strong><ProductionOrderForm item={selected}/></div>}</dialog>

 </div>;
}
