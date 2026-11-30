"use client";
import {useState,type FormEvent} from "react";
import styles from "./EditorialHome.module.css";
import {courses,directions,programs,contact,parseCoursePrice} from "../data/courses";
import {learningExamples} from "../data/learning-examples";
import {recordEvent} from "./FunnelConsent";
import {commercialEvent} from "../data/commercial-events";

const goals=[
 {label:"Освоить ИИ с нуля",ids:[]},
 {label:"Создавать контент",ids:["creative"]},
 {label:"Разрабатывать продукты",ids:["development","3d","business"]},
 {label:"Автоматизировать бизнес",ids:["systems"]},
 {label:"Освоить несколько направлений",ids:directions.map(d=>d.slug)}
];
const levels=["Не пользовался ИИ","Пробовал отдельные инструменты","Уже применяю ИИ в работе"];
const roles=[{label:"Творчество и маркетинг",ids:["creative","business"]},{label:"Разработка и IT",ids:["development","3d","systems"]},{label:"Бизнес и управление",ids:["systems","business"]},{label:"Образование и другие сферы",ids:[]},{label:"Пока не определился",ids:[]}];
const times=["До 2 часов в неделю","2–5 часов в неделю","Более 5 часов в неделю","Пока не знаю"];
const budgets=[{label:"Не указывать бюджет",max:Infinity},{label:"До 15 000 ₽",max:15000},{label:"До 50 000 ₽",max:50000},{label:"До 75 000 ₽",max:75000}];
type Answers={goal:number;level:number;role:number;time:number;budget:number;interests:string[]};
const empty:Answers={goal:-1,level:-1,role:-1,time:-1,budget:0,interests:[]};
type Match={id:string;name:string;description:string;price:number;href:string;reason:string;score:number};
const money=(v:number)=>new Intl.NumberFormat("ru-RU").format(v)+" ₽";
function rank(a:Answers):Match[]{
 const goal=goals[a.goal],role=roles[a.role],max=budgets[a.budget].max;
 if(!goal||!role)return [];
 const list:Match[]=[];
 for(const p of programs){
  const basic=p.theme==="basis";
  if(basic&&(a.level===0||a.goal===0||a.level===1))list.push({id:p.theme,name:p.name,description:p.description,price:parseCoursePrice(p.price),href:"/courses/programs/"+p.theme+"/",reason:a.level===0?"Вы ещё не пользовались ИИ: базовые навыки помогут подготовиться к специализации.":"Подходит для закрепления основ перед более узким направлением.",score:a.level===0?100:a.goal===0?90:12});
  if(!basic&&a.goal===4&&a.level>0&&a.time===2)list.push({id:p.theme,name:p.name,description:p.description,price:parseCoursePrice(p.price),href:"/courses/programs/"+p.theme+"/",reason:"Вы выбрали несколько направлений и располагаете временем для комплексной программы. Нагрузку уточните у команды.",score:18});
 }
 for(const course of courses){
  const d=directions.find(x=>x.modules.includes(course.name));if(!d)continue;
  const chosen=a.interests.includes(d.slug),goalFit=goal.ids.includes(d.slug),roleFit=role.ids.includes(d.slug);
  if(!chosen&&!goalFit)continue;
  // Supplemental courses are not represented as a standalone foundation.
  const supplemental=course.theme==="marketing"||course.theme==="product";
  const score=(chosen?12:0)+(goalFit?8:0)+(roleFit?3:0)-(supplemental?8:0);
  list.push({id:course.theme,name:course.name,description:course.description,price:parseCoursePrice(course.price),href:"/courses/course/"+course.theme+"/",reason:[chosen?"Вы отметили это направление.":"Направление соответствует вашей цели.",roleFit?"Связано с вашей сферой.":"",supplemental?"Дополнительный курс: совместимость с основной программой уточните у менеджера.":""].filter(Boolean).join(" "),score});
 }
 return list.filter(x=>x.price<=max).sort((x,y)=>y.score-x.score||x.price-y.price);
}
export default function CourseAdvisor(){
 const [answers,setAnswers]=useState<Answers>(empty),[result,setResult]=useState<Answers|null>(null);
 const valid=answers.goal>=0&&answers.level>=0&&answers.role>=0&&answers.time>=0;
 const matches=result?rank(result):[],primary=matches[0],alternatives=matches.slice(1,4);
 function choose(key:"goal"|"level"|"role"|"time"|"budget",value:number){setAnswers(a=>({...a,[key]:value}));setResult(null);recordEvent("assistant_open");commercialEvent("advisor_started",{onceKey:"advisor"});}
 function submit(e:FormEvent){e.preventDefault();if(!valid)return;setResult({...answers,interests:[...answers.interests]});recordEvent("assistant_match");commercialEvent("advisor_completed",{properties:{outcome:rank(answers).length?"match":"no_match"}});}
 const group=(legend:string,key:"goal"|"level"|"role"|"time"|"budget",items:string[])=> <fieldset><legend>{legend}</legend><div className={styles.options}>{items.map((label,i)=><button key={label} type="button" aria-pressed={answers[key]===i} onClick={()=>choose(key,i)}>{label}</button>)}</div></fieldset>;
 return <section className={styles.section+" "+styles.advisor} id="advisor" aria-labelledby="advisor-title">
 <form className={styles.copy} onSubmit={submit}><span className={styles.eyebrow}>Подбор обучения</span><h1 className={styles.title} id="advisor-title">С чего начать?</h1><p>Ответьте на несколько вопросов. Подбор работает по действующему каталогу, без регистрации и передачи ответов.</p>
 {group("01 / Цель","goal",goals.map(g=>g.label))}
 {group("02 / Ваш опыт","level",levels)}
 {group("03 / Сфера деятельности","role",roles.map(r=>r.label))}
 <fieldset><legend>04 / Интересные направления (необязательно)</legend><div className={styles.options}>{directions.map(d=><button key={d.slug} type="button" aria-pressed={answers.interests.includes(d.slug)} onClick={()=>{setAnswers(a=>({...a,interests:a.interests.includes(d.slug)?a.interests.filter(x=>x!==d.slug):[...a.interests,d.slug]}));setResult(null);recordEvent("assistant_open");commercialEvent("advisor_started",{onceKey:"advisor"});}}>{d.name}</button>)}</div></fieldset>
 {group("05 / Время на обучение","time",times)}
 {group("06 / Бюджет (необязательно)","budget",budgets.map(b=>b.label))}
 <div className={styles.advisorActions}><button type="submit" className={styles.primary} data-attention="V2" disabled={!valid}>Показать рекомендации</button><button type="button" className={styles.secondary} onClick={()=>{setAnswers({...empty,interests:[]});setResult(null);}}>Сбросить ответы</button></div></form>
 <div className={styles.advisorResult} aria-live="polite" aria-label="Результат подбора"><span className={styles.eyebrow}>Ваш маршрут</span>
 {!result?<p>Выберите цель, опыт, сферу и доступное время, чтобы получить объяснимую рекомендацию.</p>:<><h2 className={styles.title}>Рекомендация</h2>{primary?<><article className={styles.advisorCard}><h3>{primary.name}</h3><p>{primary.description}</p><strong className={styles.price}>{money(primary.price)}</strong><p><b>Почему этот вариант:</b> {primary.reason}</p>{learningExamples[primary.id]&&<p><b>Пример задачи:</b> {learningExamples[primary.id].task}</p>}<p><b>Что уточнить:</b> точный состав, входные требования, расписание, необходимые подписки и поддержку.</p><a href={primary.href} className={styles.primary} data-attention="V2" onClick={()=>{recordEvent("recommendation_click");commercialEvent("select_item",{productId:primary.id});}}>Подробнее: {primary.name}</a></article>
 {alternatives.length>0&&<><h3>Альтернативы</h3><div className={styles.matches}>{alternatives.map(m=><a key={m.id} href={m.href} onClick={()=>{recordEvent("recommendation_click");commercialEvent("select_item",{productId:m.id});}}><div><b>{m.name}</b><small>{m.reason}</small></div><span>{money(m.price)} ↗</span></a>)}</div></>}</>:<p>В каталоге нет подходящего варианта по выбранным условиям. Измените интересы или бюджет, либо обсудите маршрут с командой.</p>}
 <p><b>Ваше время:</b> {times[result.time]}. {result.time===0?"Начните с одного направления и уточните реальную учебную нагрузку.":"Согласуйте график и нагрузку до записи."}</p><p>Стоимость указана по каталогу без автоматических доплат; возможные дополнительные расходы уточняются до заявки.</p></>}
 <a className={styles.secondary} href={contact}>Обсудить подбор с командой ↗</a><small className={styles.note}>Рекомендация по правилам каталога, не диагностика и не гарантия результата. Ответы не сохраняются. При отдельном согласии аналитика учитывает только факт действия.</small></div></section>;
}
