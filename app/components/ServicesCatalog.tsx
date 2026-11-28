"use client";
import { useEffect,useRef,useState } from "react";
import { serviceGroups } from "../data/services";
import { contact } from "../data/courses";
const rub=(price:number)=>new Intl.NumberFormat("ru-RU").format(price)+" ₽";
type Group=(typeof serviceGroups)[number];
type Item=Group["items"][number];
export default function ServicesCatalog(){
 const [category,setCategory]=useState("all");
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState("asc");
 const [limit,setLimit]=useState(16);
 const [selected,setSelected]=useState<Item|null>(null);
 const [copied,setCopied]=useState(false);
 const track=useRef<HTMLDivElement>(null);
 const results=useRef<HTMLDivElement>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const opener=useRef<HTMLButtonElement|null>(null);
 const request=selected?"Здравствуйте! Хочу заказать услугу MULTUM AI: "+selected.name+". Стартовая стоимость: "+rub(selected.price)+". Подскажите, пожалуйста, условия.":"";
 const normal=query.trim().toLocaleLowerCase("ru");
 const items=serviceGroups.flatMap(group=>group.items.map(item=>({...item,group:group.title,id:group.id+"-"+item.name,category:group.id}))).filter(item=>(category==="all"||item.category===category)&&(!normal||(item.name+" "+item.scope+" "+item.group).toLocaleLowerCase("ru").includes(normal))).sort((a,b)=>sort==="asc"?a.price-b.price:b.price-a.price);
 useEffect(()=>setLimit(16),[category,query,sort]);
 const active=serviceGroups.find(group=>group.id===category);
 const choose=(id:string)=>{setCategory(id);requestAnimationFrame(()=>results.current?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));};
 function slide(direction:number){const node=track.current,first=node?.querySelector<HTMLElement>(".services-group-card");if(node&&first)node.scrollBy({left:direction*(first.offsetWidth+14),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
 function open(item:Item,button:HTMLButtonElement){opener.current=button;setSelected(item);setCopied(false);}
 useEffect(()=>{if(selected&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[selected]);
 async function copy(){try{await navigator.clipboard.writeText(request);setCopied(true);}catch{setCopied(false);}}
 return <div className="services-catalog">
 <header className="services-cover"><div className="services-cover-copy"><p className="portfolio-gallery-kicker">MULTUM AI / CREATIVE & TECHNOLOGY</p><h1>Создаём.<br/><em>Воплощаем.</em></h1><p>От одного изображения до полноценной AI-системы для вашего бизнеса.</p><div className="services-cover-actions"><a href="#service-prices" data-glass="orange" className="portfolio-live-cta">Выбрать услугу ↘</a><a href="/portfolio/#all-projects" data-glass="white" className="portfolio-live-cta">Наши работы ↗</a></div><span className="services-from">Услуги от <strong>500 ₽</strong></span></div>
 <div className="services-cover-art"><img src="/images/multum-portfolio-upload/multum-work-automotive-04.webp" alt="Автомобильный AI-визуал MULTUM" fetchPriority="high" decoding="async"/><img src="/images/multum-portfolio-upload/multum-work-beauty-01.webp" alt="Предметный AI-визуал" decoding="async"/><img src="/images/multum-portfolio-upload/multum-work-architecture-05.webp" alt="Архитектурный AI-визуал" decoding="async"/></div></header>
 <section className="services-category-section" aria-label="Направления услуг"><div className="services-section-head"><div><p className="portfolio-gallery-kicker">EXPLORE SERVICES</p><h2>Выберите направление</h2></div><div className="portfolio-gallery-carousel-nav"><button type="button" data-glass="white" onClick={()=>slide(-1)} aria-label="Предыдущие направления">←</button><button type="button" data-glass="white" onClick={()=>slide(1)} aria-label="Следующие направления">→</button></div></div><div className="services-group-track" ref={track} tabIndex={0} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();slide(e.key==="ArrowLeft"?-1:1);}}}>{serviceGroups.map(group=><button className="services-group-card" key={group.id} type="button" aria-pressed={category===group.id} onClick={()=>choose(group.id)}><div className="services-group-image"><img src={group.image} alt="" loading="lazy" decoding="async"/><span>↗</span></div><h3>{group.title}</h3><p>{group.description}</p><strong>от {rub(group.items[0].price)}</strong></button>)}</div></section>
 <section id="service-prices" ref={results} className="services-prices"><div className="services-section-head"><div><p className="portfolio-gallery-kicker">PRICE LIST</p><h2>{active?active.title:"Прейскурант"}</h2></div>{active&&<button type="button" data-glass="white" className="services-reset" onClick={()=>choose("all")}>Все услуги</button>}</div>
 <div className="services-toolbar"><label className="services-search"><span>Поиск услуги</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Например, нейрофотосессия"/></label><label className="services-sort"><span>Сортировка</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="asc">Сначала доступные</option><option value="desc">Сначала дорогие</option></select></label></div>
 <div className="services-price-list">{items.slice(0,limit).map(item=><article key={item.id} className="services-price-row"><div><span className="services-row-category">{item.group}</span><h3>{item.name}</h3><p>{item.scope}</p></div><div className="services-row-action"><strong>от {rub(item.price)}</strong><button type="button" data-glass="white" onClick={e=>open(item,e.currentTarget)} aria-label={"Заказать "+item.name}>↗</button></div></article>)}{!items.length&&<p className="services-empty">Ничего не найдено. Попробуйте другой запрос или направление.</p>}</div>{items.length>limit&&<button className="services-more" data-glass="white" type="button" onClick={()=>setLimit(n=>n+16)}>Показать ещё услуги ↓</button>}<p className="services-note">Стартовые цены действуют для указанного базового объёма. Итоговая смета согласуется после брифа; сложность, правки, лицензии, подписки, API, хостинг и сторонние расходы могут оплачиваться отдельно. Возможность реализации и сроки подтверждаются до заказа.</p></section>
 <footer className="services-end"><h2>Есть идея <em>сложнее?</em></h2><p>Обсудим задачу и подготовим индивидуальную смету.</p><a className="portfolio-live-cta" data-glass="orange" href={contact} target="_blank" rel="noopener noreferrer">Обсудить проект ↗</a></footer>
 <dialog ref={dialog} className="services-order-dialog" aria-label="Запрос на услугу" onClose={()=>{setSelected(null);opener.current?.focus({preventScroll:true});}} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}>{selected&&<div><button className="services-order-close" type="button" data-glass="white" onClick={()=>dialog.current?.close()} aria-label="Закрыть">×</button><p className="portfolio-gallery-kicker">MULTUM AI / PROJECT REQUEST</p><h2>{selected.name}</h2><p>{selected.scope}</p><strong>от {rub(selected.price)}</strong><p>Скопируйте запрос и отправьте его в Telegram. Мы согласуем объём, стоимость и сроки.</p><textarea readOnly value={request} aria-label="Текст запроса"/><div className="services-order-actions"><button type="button" data-glass="white" onClick={()=>void copy()}>{copied?"Скопировано":"Скопировать запрос"}</button><a className="portfolio-live-cta" data-glass="orange" href={contact} target="_blank" rel="noopener noreferrer">Открыть Telegram ↗</a></div></div>}</dialog>
 </div>;
}
