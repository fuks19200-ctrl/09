"use client";
import {useEffect,useState} from "react";
import {courses} from "../data/courses";
import {learningExamples} from "../data/learning-examples";
import styles from "./Discovery.module.css";
import {commercialEvent} from "../data/commercial-events";

const criteria=["Я указал конкретную цель и ожидаемый результат.","Я описал существенные условия или ограничения задачи.","Я проверил свою попытку по критерию выбранного направления."];
export default function FirstSuccess(){
 const [id,setId]=useState(courses[0].theme),[draft,setDraft]=useState(""),[checks,setChecks]=useState<boolean[]>([false,false,false]),[review,setReview]=useState(false);
 const [confidence,setConfidence]=useState("");
 const course=courses.find(c=>c.theme===id)||courses[0],example=learningExamples[course.theme];
 function reset(next:string){setId(next);setDraft("");setChecks([false,false,false]);setReview(false);setConfidence("");}
 useEffect(()=>{const requested=new URLSearchParams(location.search).get("practice");if(courses.some(c=>c.theme===requested))setId(requested!);},[]);
 return <section className={styles.section} id="first-success" aria-labelledby="first-success-title"><div className={styles.kicker}>MULTUM OPEN / FIRST SUCCESS — ПИЛОТ</div><h2 id="first-success-title">Ваш первый практический шаг.</h2><p>Попробуйте одну задачу бесплатно, без аккаунта. Напишите собственный вариант и проверьте его по критериям. Это ознакомительная практика, а не полноценный урок или экзамен.</p>
 <div className={styles.workspace}><form className={styles.form} onSubmit={e=>{e.preventDefault();if(draft.trim()&&!review){setReview(true);commercialEvent("demo_completed",{productId:id,properties:{kind:"self_review"}});}}}>
 <label>Выберите практику<select value={id} onChange={e=>reset(e.target.value)}>{courses.map(c=><option key={c.theme} value={c.theme}>{c.name}</option>)}</select></label>
 <h3>{example.goal}</h3><p>{example.task}</p>
 <label>Ваша самостоятельная попытка<textarea value={draft} onChange={e=>{if(e.target.value.trim())commercialEvent("demo_started",{productId:id,properties:{kind:"self_review"},onceKey:id});setDraft(e.target.value);setReview(false);setChecks([false,false,false]);setConfidence("");}} required maxLength={2000} rows={6} placeholder="Опишите свой вариант решения. Не вводите личные или конфиденциальные данные."/></label>
 <button className={styles.primary} type="submit" disabled={!draft.trim()}>Перейти к самопроверке</button>
 </form><div className={styles.practiceReview} aria-label="Самопроверка практики"><h3>Проверьте свой результат</h3>{!review?<p>Сначала самостоятельно выполните задание. Затем откроется список критериев.</p>:<><p><strong>Критерий направления:</strong> {example.check}</p><fieldset><legend>Отметьте только то, что действительно выполнено</legend>{criteria.map((label,i)=><label key={label}><input type="checkbox" checked={checks[i]} onChange={e=>{const checked=e.target.checked;setChecks(old=>old.map((v,j)=>i===j?checked:v));}}/>{label}</label>)}</fieldset><label className={styles.confidence}>Насколько уверенно вы справились? (необязательно)<select value={confidence} onChange={e=>setConfidence(e.target.value)}><option value="">Не отвечать</option><option>Пока сложно</option><option>С подсказкой могу повторить</option><option>Могу повторить самостоятельно</option></select></label><p role="status">Самооценка: {checks.filter(Boolean).length} из {criteria.length} критериев. {checks.every(Boolean)?"Вы отметили все критерии. Попробуйте применить тот же подход к другой задаче.":"Вернитесь к попытке и доработайте недостающие пункты."}</p><p>Проверка выполняется вами, не ИИ и не преподавателем. Она не подтверждает освоение навыка.</p><a className={styles.link} href={"/courses/course/"+course.theme+"/"}>Изучить программу: {course.name} ↗</a></>}</div></div>
 <p>Текст попытки и самооценка остаются в памяти страницы и исчезают при перезагрузке. Данные не отправляются и не сохраняются.</p><a className={styles.link} href="/courses/advisor/">Подобрать обучение ↗</a></section>;
}
