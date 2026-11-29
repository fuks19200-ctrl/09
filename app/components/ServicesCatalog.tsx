"use client";
import { useEffect,useRef,useState } from "react";
import { serviceGroups } from "../data/services";
import { serviceExamples } from "../data/service-examples";
import { contact } from "../data/courses";
const rub=(price:number)=>new Intl.NumberFormat("ru-RU").format(price)+" ₽";
type Group=(typeof serviceGroups)[number];
type Item=Group["items"][number];
const families=[
 {id:"creative",label:"Креатив",title:"Визуал и продакшн",description:"Фото, дизайн, видео и анимация",ids:["visual","design","marketplace","video","greetings","cartoons","series"],image:"/images/multum-portfolio-upload/multum-work-fashion-03.webp"},
 {id:"tech",label:"Технологии",title:"Цифровые решения",description:"Сайты, агенты и автоматизация",ids:["web","bots","automation","3d"]},
 {id:"strategy",label:"Стратегия",title:"Контент и стратегия",description:"Тексты, звук и продвижение",ids:["text","audio","marketing","consult"]}
];
const Arrow=()=> <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>;
export default function ServicesCatalog(){
 const [category,setCategory]=useState("visual");
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState("asc");
 const [limit,setLimit]=useState(16);
 const [selected,setSelected]=useState<Item|null>(null);
 const [copied,setCopied]=useState(false);

 const results=useRef<HTMLDivElement>(null);
 const exampleTrack=useRef<HTMLDivElement>(null);
 const [exampleEdges,setExampleEdges]=useState({prev:false,next:false});
 const dialog=useRef<HTMLDialogElement>(null);
 const opener=useRef<HTMLButtonElement|null>(null);
 const request=selected?"Здравствуйте! Хочу заказать услугу MULTUM AI: "+selected.name+". Стартовая стоимость: "+rub(selected.price)+". Подскажите, пожалуйста, условия.":"";
 const normal=query.trim().toLocaleLowerCase("ru");
 const items=serviceGroups.flatMap(group=>group.items.map(item=>({...item,group:group.title,id:group.id+"-"+item.name,category:group.id}))).filter(item=>(category==="all"||item.category===category)&&(!normal||(item.name+" "+item.scope+" "+item.group).toLocaleLowerCase("ru").includes(normal))).sort((a,b)=>sort==="asc"?a.price-b.price:b.price-a.price);
 useEffect(()=>setLimit(16),[category,query,sort]);
 const active=serviceGroups.find(group=>group.id===category);
 const family=families.find(f=>f.ids.includes(category));
 const navigationGroups=family?serviceGroups.filter(g=>family.ids.includes(g.id)):serviceGroups;
 useEffect(()=>{const node=exampleTrack.current;if(!node)return;node.scrollLeft=0;const sync=()=>{const prev=node.scrollLeft>2;const next=node.scrollLeft+node.clientWidth<node.scrollWidth-2;setExampleEdges(old=>old.prev===prev&&old.next===next?old:{prev,next});};sync();node.addEventListener("scroll",sync,{passive:true});const observer=new ResizeObserver(sync);observer.observe(node);return()=>{node.removeEventListener("scroll",sync);observer.disconnect();};},[category]);
 function slideExamples(direction:number){const node=exampleTrack.current;if(!node)return;const card=node.querySelector<HTMLElement>(".services-example-card");const gap=parseFloat(getComputedStyle(node).columnGap)||0;node.scrollBy({left:direction*((card?.offsetWidth||node.clientWidth)+gap),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
 const choose=(id:string,scroll=false)=>{setCategory(id);setQuery("");setLimit(16);if(scroll)requestAnimationFrame(()=>results.current?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));};
 function open(item:Item,button:HTMLButtonElement){opener.current=button;setSelected(item);setCopied(false);}
 useEffect(()=>{if(selected&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[selected]);
 async function copy(){try{await navigator.clipboard.writeText(request);setCopied(true);}catch{setCopied(false);}}
 return <div className="services-catalog">
 <header className="services-cover">
  <div className="services-cover-copy"><p className="portfolio-gallery-kicker"><span/> MULTUM AI / CREATIVE STUDIO</p><h1>Создаём.<br/><em>Воплощаем.</em></h1><p>Визуалы, видео и цифровые решения для ваших идей и бизнеса.</p><span className="services-from">Услуги от <strong>{rub(Math.min(...serviceGroups.flatMap(g=>g.items.map(i=>i.price))))}</strong></span><div className="services-cover-actions"><a href="#service-directions" data-glass="orange" className="portfolio-live-cta">Выбрать услугу <span aria-hidden="true">↘</span></a><a href="/portfolio/#all-projects" data-glass="white" className="portfolio-live-cta">Наши работы <span aria-hidden="true">↗</span></a></div></div>
  <div className="services-cover-art">
   <figure className="services-editorial-photo"><img src="/images/multum-portfolio-upload/multum-work-automotive-04.webp" alt="Автомобильная визуальная концепция MULTUM" fetchPriority="high" decoding="async"/><figcaption>AI VISUAL / AUTOMOTIVE</figcaption></figure>
   <figure className="services-editorial-photo"><img src="/images/multum-portfolio-upload/multum-work-beauty-01.webp" alt="Предметная визуальная концепция MULTUM" decoding="async"/><figcaption>ART DIRECTION / BEAUTY</figcaption></figure>
  </div>
 </header>
 <section id="service-directions" className="services-category-section" aria-label="Направления услуг">
 <div className="services-section-head"><div><p className="portfolio-gallery-kicker">MULTUM / SERVICES</p><h2>Что создаём <em>для вас.</em></h2></div><button className="services-reset services-all-prices" data-glass="white" type="button" aria-pressed={category==="all"} onClick={()=>choose("all",true)}>Весь прайс <Arrow/></button></div>
 <div className="services-family-switch" aria-label="Выберите тип проекта">{families.map(f=><button key={f.id} type="button" className="services-family-tile" data-family={f.id} aria-pressed={family?.id===f.id} onClick={()=>{if(family?.id!==f.id)choose(f.ids[0]);}}>
 <span className="services-family-tile-label">{f.label}</span><span className="services-family-tile-title">{f.title}</span><span className="services-family-tile-desc">{f.description}</span>
 {f.image&&<img src={f.image} alt="" loading="lazy" decoding="async"/>}
 {f.id==="tech"&&<span className="services-family-symbol" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none"><rect x="12" y="15" width="76" height="70" rx="11"/><path d="M12 33h76M40 48 27 59l13 11m20-22 13 11-13 11M55 43 45 75"/></svg></span>}
 {f.id==="strategy"&&<span className="services-family-symbol" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none"><path d="M18 79h65M23 73V52m19 21V40m19 33V25m19 48V13M19 39l23-15 19 2 19-16"/></svg></span>}
 <span className="services-family-tile-arrow"><Arrow/></span></button>)}</div>
 <div className="services-workspace" data-family={family?.id||"creative"}>
 <nav className="services-workspace-nav" aria-label="Услуги направления"><p className="services-nav-caption">Направления</p><div className="services-workspace-options">{navigationGroups.map(group=><button key={group.id} type="button" className="services-direction-option" aria-pressed={category===group.id} onClick={()=>choose(group.id)}><span><b>{group.title}</b><small>от {rub(group.items[0].price)}</small></span><Arrow/></button>)}</div></nav>
 <section id="service-prices" ref={results} className="services-prices"><div className="services-section-head"><div><p className="portfolio-gallery-kicker">PRICE LIST</p><h2>{active?active.title:"Прейскурант"}</h2>{active&&<p className="services-active-description">{active.description}</p>}</div>{active&&<span className="services-current-price">от <strong>{rub(active.items[0].price)}</strong></span>}</div>
 <div className="services-toolbar"><label className="services-search"><span>Поиск услуги</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={active?"Поиск в направлении":"Поиск по всем услугам"}/></label><label className="services-sort"><span>Сортировка</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="asc">Сначала доступные</option><option value="desc">Сначала дорогие</option></select></label></div>
 <div className="services-table-head" aria-hidden="true"><span>Услуга</span><span>Стоимость</span></div><div className="services-price-list">{(active?items:items.slice(0,limit)).map(item=><article key={item.id} className="services-price-row"><div>{!active&&<span className="services-row-category">{item.group}</span>}<h3>{item.name}</h3><p>{item.scope}</p></div><div className="services-row-action"><strong>от {rub(item.price)}</strong><button type="button" className="services-order-action" onClick={e=>open(item,e.currentTarget)} aria-label={"Заказать "+item.name}><span>Заказать</span><Arrow/></button></div></article>)}{!items.length&&<p className="services-empty">Ничего не найдено. Попробуйте другой запрос или направление.</p>}</div>{!active&&items.length>limit&&<button className="services-more" data-glass="white" type="button" onClick={()=>setLimit(n=>n+16)}>Показать ещё услуги ↓</button>}<p className="services-note">Стартовые цены действуют для указанного базового объёма. Итоговая смета согласуется после брифа; сложность, правки, лицензии, подписки, API, хостинг и сторонние расходы могут оплачиваться отдельно. Возможность реализации и сроки подтверждаются до заказа.</p></section></div></section>
 {active&&<section className="services-examples" data-family={family?.id||"creative"} aria-label="Что можно создать"><div className="services-section-head"><div><p className="portfolio-gallery-kicker">CREATIVE POSSIBILITIES</p><h2>Что можно <em>создать.</em></h2></div><div className="portfolio-gallery-carousel-nav"><button type="button" data-glass="white" onClick={()=>slideExamples(-1)} disabled={!exampleEdges.prev} aria-label="Предыдущие идеи">←</button><button type="button" data-glass="white" onClick={()=>slideExamples(1)} disabled={!exampleEdges.next} aria-label="Следующие идеи">→</button></div></div><p className="services-examples-intro">Выберите идею и обсудите её с нами. Фотографии — визуальные концепции.</p><div className="services-examples-grid services-examples-mosaic" key={active.id} ref={exampleTrack} tabIndex={0} role="region" aria-label="Листайте идеи горизонтально" onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();slideExamples(e.key==="ArrowLeft"?-1:1);}}}>{(serviceExamples[active.id]||[]).map((example,index)=>{const item=active.items.find(service=>service.name===example.service);if(!item)return null;return <button key={example.title} type="button" className="services-example-card" data-tone={index%4} data-format={index%4===0||index%4===3||index===(serviceExamples[active.id]||[]).length-1&&index%4===1?"tall":"small"} data-photo={example.image?"true":"false"} onClick={e=>open(item,e.currentTarget)}>{example.image?<img src={example.image} alt="" loading="lazy" decoding="async"/>:<div className="services-example-type" aria-hidden="true">{family?.label||"MULTUM AI"}</div>}<span className="services-example-arrow" aria-hidden="true"><Arrow/></span><span className="services-example-copy"><b>{example.title}</b><small>от {rub(item.price)}</small></span></button>;})}</div></section>}
 <footer className="services-end"><div><p className="portfolio-gallery-kicker">LET’S CREATE</p><h2>Есть идея?<br/><em>Обсудим.</em></h2><p>Расскажите о задаче — подберём подходящий формат и согласуем стоимость.</p></div><a className="portfolio-live-cta" data-glass="orange" href={contact} target="_blank" rel="noopener noreferrer">Обсудить проект ↗</a></footer>
 <dialog ref={dialog} className="services-order-dialog" aria-label="Запрос на услугу" onClose={()=>{setSelected(null);opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>{selected&&<div><button className="services-order-close" type="button" data-glass="white" onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button><p className="portfolio-gallery-kicker">MULTUM AI / PROJECT REQUEST</p><h2>{selected.name}</h2><p>{selected.scope}</p><strong>от {rub(selected.price)}</strong><p>Скопируйте запрос и отправьте его в Telegram. Мы согласуем объём, стоимость и сроки.</p><textarea readOnly value={request} aria-label="Текст запроса"/><div className="services-order-actions"><button type="button" data-glass="white" onClick={()=>void copy()}>{copied?"Скопировано":"Скопировать запрос"}</button><a className="portfolio-live-cta" data-glass="orange" href={contact} target="_blank" rel="noopener noreferrer">Открыть Telegram ↗</a></div></div>}</dialog>
 </div>;
}
