import type {ReactNode} from "react";
import {contact,programs,customProgramMin,customProgramDiscount} from "../data/courses";
import EditorialDirections from "./EditorialDirections";
import styles from "./EditorialHome.module.css";
export default function CoursesContent({embedded=false,afterPortfolio}:{embedded?:boolean;afterPortfolio?:ReactNode}={}){
 const Heading=embedded?"h2":"h1";
 return <>
 <section className={styles.pageIntro} id="programs"><span className={styles.eyebrow}>Обучение</span><Heading className={styles.pageTitle} data-attention="V1">Программы обучения.</Heading><p className={styles.intro} data-attention="V3">Две готовые программы или набор курсов на выбор.</p></section>
 <section className={styles.section}><div className={styles.programList}>
 {programs.map((p,i)=><article className={styles.program} key={p.theme}><span className={styles.eyebrow}>0{i+1} / {p.label}</span><h2>{p.name}</h2><p>{p.description}</p><strong className={styles.price}>{p.price} ₽</strong><a className={styles.primary} href={"/courses/programs/"+p.theme+"/"}>Подробнее</a></article>)}
 <article className={styles.program}><span className={styles.eyebrow}>03 / Индивидуальная программа</span><h2>Своя программа</h2><p>Выберите минимум {customProgramMin} курса со скидкой {customProgramDiscount}%.</p><a className={styles.primary} href="/courses/programs/custom/">Собрать программу</a></article>
 </div></section>
 <section className={styles.section+" "+styles.split+" "+styles.subtle}><div className={styles.copy}><span className={styles.eyebrow}>Философия MULTUM AI</span><h2 className={styles.title}>Мыслить.<br/>Создавать.<br/>Опережать.</h2><p>Технологии меняют мир. Мы учим менять его вместе с ними.</p><a className={styles.textLink} href="/courses/advisor/">Выбрать курс ↗</a></div><figure className={styles.photo}><img src={"/images/"+encodeURIComponent("Serenität im orangefarbenen Sonnenlicht.png")} alt="" loading="lazy" decoding="async"/></figure></section>
 <EditorialDirections heading="Выберите своё направление."/>
 <section className={styles.section+" "+styles.contact}><h2 className={styles.title}>С чего начать?</h2><div className={styles.copy}><p>Выберите цель и бюджет — покажем подходящие варианты из действующего каталога.</p><a className={styles.primary} data-attention="V2" href="/courses/advisor/">Подобрать обучение</a></div></section>
 {afterPortfolio}
 <section className={styles.section+" "+styles.contact}><h2 className={styles.title}>Нужна помощь с выбором курса?</h2><div className={styles.copy}><p>Обсудим ваши цели и подходящий формат обучения.</p><a className={styles.primary} href={contact}>Консультация</a></div></section>
 </>;
}