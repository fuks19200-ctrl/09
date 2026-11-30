import { directions } from "../data/courses";
import styles from "./EditorialHome.module.css";
import EditorialPhoto from "./EditorialPhoto";

const portrait = "/images/" + encodeURIComponent("Модный дуэт в стиле M.png");

export default function HomeOverview() {
 return <>
  <section className={styles.section + " " + styles.split} id="about" data-rhythm="identity" data-grid="editorial" aria-labelledby="editorial-about-title">
    <figure className={styles.photo+" "+styles.founderPhoto}><EditorialPhoto variant="founders" sizes="(max-width: 900px) 90vw, 45vw" src={portrait} alt="Основательницы MULTUM AI" loading="lazy" decoding="async"/></figure>
    <div className={styles.copy}>
      <span className={styles.eyebrow}>О нас</span>
      <h2 className={styles.title} id="editorial-about-title">Будущее принадлежит тем, кто умеет думать</h2>
      <p>Мы — Алина и Дарья, основательницы MULTUM AI.</p>
      <p>Создавая школу, мы хотели изменить привычный подход к образованию и показать, что искусственный интеллект способен раскрывать потенциал человека.</p>
      <a className={styles.textLink} href="/about/">О нас <span aria-hidden="true">↗</span></a>
    </div>
  </section>
  <section className={styles.section + " " + styles.approach} id="approach" data-rhythm="confidence" data-grid="editorial" aria-labelledby="editorial-approach-title">
    <div className={styles.copy}>
      <span className={styles.eyebrow}>Наш подход</span>
      <h2 className={styles.title} id="editorial-approach-title">От знаний — к реальным возможностям</h2>
      <a className={styles.textLink} href="/about/approach/">Подробнее <span aria-hidden="true">↗</span></a>
    </div>
    <ol className={styles.principles}>
      {["Мыслить самостоятельно","Превращать идеи в продукты","Использовать технологии для достижения собственных целей"].map((title,i)=><li key={title}><span className={styles.index}>0{i+1}</span><span>{title}</span></li>)}
    </ol>
  </section>
  <section className={styles.section} id="directions" data-rhythm="exploration" aria-labelledby="editorial-directions-title">
    <header className={styles.directionHeader}><div><span className={styles.eyebrow}>Курсы</span><h2 className={styles.title} id="editorial-directions-title">Направления обучения</h2></div><a className={styles.textLink} href="/courses/">Все курсы <span aria-hidden="true">↗</span></a></header>
    <div className={styles.directionList}>
      {directions.map(d=><a className={styles.direction} href={"/courses/"+d.slug+"/"} key={d.slug}><span className={styles.index}>{d.code}</span><h3>{d.name}</h3><p>{d.description}</p><span className={styles.arrow} aria-hidden="true">↗</span></a>)}
    </div>
  </section>
 </>;
}
