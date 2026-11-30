"use client";
import {useEffect,useRef} from "react";
import {courses,customProgramDiscount,customProgramMin} from "../data/courses";
import {useCart,CoursePrice,AddCourseButton} from "./CourseCart";
import styles from "./EditorialHome.module.css";
export default function CustomProgramDetail(){const cart=useCart();const started=useRef(false);useEffect(()=>{if(cart.ready&&!started.current){started.current=true;cart.setMode("custom");}},[cart.ready]);return <>
<p className={styles.intro}>Выберите минимум {customProgramMin} курса со скидкой {customProgramDiscount}%.</p><p className="multum-context-help">Стоимость со скидкой становится применимой при выборе от {customProgramMin} курсов. До этого итог предварительный.</p>
{cart.mode!=="custom"&&<button className={styles.primary} type="button" onClick={()=>cart.setMode("custom")}>Режим своей программы</button>}
<div className={styles.directionList}>{courses.map(c=><article className={styles.courseRow} key={c.theme}><div><h3>{c.name}</h3><p>{c.description}</p></div><div className={styles.courseAction}><strong><CoursePrice courseId={c.theme}/> ₽</strong><AddCourseButton courseId={c.theme} className={styles.primary} label="Добавить в программу"/></div></article>)}</div>
<div className={styles.purchase}><button className={styles.primary} data-attention="V2" onClick={cart.open} type="button">Открыть корзину</button></div></>;}
