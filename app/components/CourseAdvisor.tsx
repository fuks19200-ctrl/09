"use client";
import {useState} from "react";
import {courses,directions,programs,contact,parseCoursePrice} from "../data/courses";
const goals=[
 {label:"Освоить AI с нуля",ids:[],text:"Начните с базовых инструментов и практики составления запросов."},
 {label:"Создавать контент",ids:["creative"],text:"Освойте визуалы, дизайн, видео и анимацию."},
 {label:"Разрабатывать продукты",ids:["development","3d"],text:"Создавайте сайты, игры и трёхмерные объекты."},
 {label:"Автоматизировать бизнес",ids:["systems","business"],text:"Изучите AI-агентов, автоматизацию и создание AI-продуктов."}
];
const budgets=[{label:"До 15 000 ₽",max:15000},{label:"До 50 000 ₽",max:50000},{label:"До 75 000 ₽",max:75000},{label:"Без ограничения",max:Infinity}];
export default function CourseAdvisor(){
 const [goal,setGoal]=useState(0),[budget,setBudget]=useState(0);
 const chosen=goals[goal],max=budgets[budget].max;
 const matches=goal===0?programs.filter(p=>parseCoursePrice(p.price)<=max).map(p=>({name:p.name,price:p.price+" ₽",desc:p.description,href:"/courses/programs/"+p.theme+"/"})):directions.filter(d=>chosen.ids.includes(d.slug)).flatMap(d=>courses.filter(c=>d.modules.includes(c.name)&&parseCoursePrice(c.price)<=max).map(c=>({name:c.name,price:c.price,desc:c.description,href:"/courses/course/"+c.theme+"/"})));
 return <section className="editorial-shell decision-section" id="advisor" aria-labelledby="advisor-title"><div className="decision-panel"><div className="decision-questions"><p className="editorial-kicker">ПОДБОР ОБУЧЕНИЯ</p><h2 id="advisor-title">С чего начать?</h2><p>Выберите цель и бюджет — покажем подходящие варианты из действующего каталога.</p><fieldset><legend>01 / Что хотите освоить?</legend><div className="decision-options">{goals.map((g,i)=><button key={g.label} type="button" aria-pressed={goal===i} onClick={()=>setGoal(i)}>{g.label}</button>)}</div></fieldset><fieldset><legend>02 / Бюджет на обучение</legend><div className="decision-options">{budgets.map((b,i)=><button key={b.label} type="button" aria-pressed={budget===i} onClick={()=>setBudget(i)}>{b.label}</button>)}</div></fieldset></div><div className="decision-result" aria-live="polite"><p className="editorial-kicker">ВАШИ ВАРИАНТЫ</p><h3>{chosen.label}</h3><p>{chosen.text}</p><div className="decision-matches">{matches.length?matches.map(m=><a key={m.name} href={m.href}><div><b>{m.name}</b><small>{m.desc}</small></div><span>{m.price} <i aria-hidden="true">↗</i></span></a>):<p>В этом бюджете нет курса по выбранной цели. Измените бюджет или рассмотрите BASIC за {programs[0].price} ₽.</p>}</div><a className="editorial-secondary" href={contact}>Обсудить подбор с командой <span aria-hidden="true">↗</span></a><small className="decision-note">Подбор по каталогу и бюджету, не индивидуальная образовательная диагностика.</small></div></div></section>;
}
