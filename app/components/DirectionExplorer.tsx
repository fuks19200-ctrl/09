"use client";
import {useState} from "react";
import {directions,courses} from "../data/courses";
const pictures:Record<string,string>={
 creative:"/images/multum-portfolio-upload/multum-work-fashion-03.webp",
 development:"/images/%D0%9D%D0%BE%D1%83%D1%82%D0%B1%D1%83%D0%BA%20%D1%81%20%D0%BB%D0%B5%D0%BD%D0%B4%D0%B8%D0%BD%D0%B3%D0%BE%D0%BC%20MULTUM.AI.png",
 "3d":"/images/multum-portfolio-upload/multum-work-art-02.webp",
 systems:"/images/%D0%A2%D0%B2%D0%BE%D1%80%D1%87%D0%B5%D1%81%D0%BA%D0%BE%D0%B5%20%D1%80%D0%B0%D0%B1%D0%BE%D1%87%D0%B5%D0%B5%20%D0%BC%D0%B5%D1%81%D1%82%D0%BE%20%D1%81%20%D0%BA%D0%BE%D0%B4%D0%BE%D0%BC.png",
 business:"/images/multum-portfolio-upload/multum-work-beauty-03.webp"
};
const shortNames=["Креатив","Разработка","3D","ИИ-системы","Бизнес"];
export default function DirectionExplorer(){
 const [active,setActive]=useState(0);
 return <section className="editorial-shell school-directions" id="directions" aria-labelledby="directions-title">
 <header className="editorial-section-head"><div><p className="editorial-kicker">СПЕЦИАЛИЗАЦИИ</p><h2 id="directions-title">Выберите своё <em>направление.</em></h2></div><p>Пять направлений, десять курсов.</p></header>
 <div className="school-direction-accordion">{directions.map((d,i)=><article className="school-direction-card" data-active={i===active} key={d.slug} onPointerEnter={e=>{if(e.pointerType==="mouse"&&window.matchMedia("(hover:hover) and (pointer:fine)").matches&&!e.currentTarget.parentElement?.contains(document.activeElement))setActive(i);}}>
 <img src={pictures[d.slug]} alt="" loading="lazy" decoding="async"/>
 <button className="school-direction-trigger" id={"school-direction-"+i} type="button" aria-label={d.name} aria-expanded={i===active} aria-controls={"school-direction-panel-"+i} onClick={()=>setActive(i)} onFocus={()=>setActive(i)} onKeyDown={e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key))return;e.preventDefault();const n=e.key==="Home"?0:e.key==="End"?directions.length-1:(i+(e.key==="ArrowRight"||e.key==="ArrowDown"?1:directions.length-1))%directions.length;document.getElementById("school-direction-"+n)?.focus();}}><span className="school-direction-number">{d.code}</span><span className="school-direction-short">{shortNames[i]}</span><span className="school-direction-plus" aria-hidden="true">{i===active?"●":"+"}</span></button>
 <div className="school-direction-panel" id={"school-direction-panel-"+i} hidden={i!==active}><p className="editorial-kicker">НАПРАВЛЕНИЕ {d.code}</p><h3>{d.name}</h3><p>{d.description}</p><div className="school-direction-modules">{courses.filter(c=>d.modules.includes(c.name)).map(c=><span key={c.name}>{c.name}</span>)}</div><a className="editorial-primary" href={"/courses/"+d.slug+"/"}>Посмотреть курсы <span aria-hidden="true">↗</span></a></div>
 </article>)}</div>
 </section>;
}
