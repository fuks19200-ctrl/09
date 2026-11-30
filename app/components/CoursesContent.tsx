import ResponsiveImage from "./ResponsiveImage";
import type {ReactNode} from "react";
import ProgramComparison from "./ProgramComparison";
import LearningDecision from "./LearningDecision";
import EditorialDirections from "./EditorialDirections";
import styles from "./EditorialHome.module.css";
export default function CoursesContent({embedded=false,afterPortfolio}:{embedded?:boolean;afterPortfolio?:ReactNode}={}){
 const Heading=embedded?"h2":"h1";
 return <>
 <section className={styles.pageIntro} id="programs" data-rhythm="exploration"><span className={styles.eyebrow}>Обучение</span><Heading className={styles.pageTitle} data-attention="V1">Программы обучения.</Heading><p className={styles.intro} data-attention="V3">Две готовые программы или набор курсов на выбор.</p></section>
 <ProgramComparison/>

 <EditorialDirections heading="Выберите своё направление."/>
 <section className={styles.section+" "+styles.contact} data-rhythm="decision"><h2 className={styles.title}>С чего начать?</h2><div className={styles.copy}><p>Выберите цель и бюджет — покажем подходящие варианты из действующего каталога.</p><a className={styles.primary} data-attention="V2" href="/courses/advisor/">Подобрать обучение</a></div></section>
 <section className={styles.section+" "+styles.labTeaser}><div className={styles.copy}><span className={styles.eyebrow}>MULTUM AI LAB</span><h2 className={styles.title}>Попробуйте сами.</h2><p>Карта направлений, конструктор промптов и базовые понятия ИИ.</p><a className={styles.primary} data-attention="V2" href="/lab/">Открыть AI Lab</a></div></section>
 <LearningDecision/>
 <section className={styles.section+" "+styles.split+" "+styles.subtle} data-rhythm="identity" data-grid="editorial"><div className={styles.copy}><span className={styles.eyebrow}>Философия MULTUM AI</span><h2 className={styles.title}>Мыслить.<br/>Создавать.<br/>Опережать.</h2><p>Технологии меняют мир. Мы учим менять его вместе с ними.</p><a className={styles.textLink} href="/courses/advisor/">Выбрать курс ↗</a></div><figure className={styles.photo}><ResponsiveImage sizes="(max-width: 767px) 90vw, 42vw" src={"/images/"+encodeURIComponent("Serenität im orangefarbenen Sonnenlicht.png")} alt="Фирменный редакционный портрет MULTUM AI" loading="lazy" decoding="async"/></figure></section>
 {afterPortfolio}

 </>;
}