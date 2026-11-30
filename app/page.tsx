import SiteNav from "./components/SiteNav";
import HomeOverview from "./components/HomeOverview";
import PortfolioContent from "./components/PortfolioContent";
import {contact} from "./data/courses";
import styles from "./components/EditorialHome.module.css";

const originalHero="/images/"+encodeURIComponent("Взгляд сквозь оранжевые волны.png");
const serviceVisual="/images/multum-portfolio-upload/multum-work-architecture-01.webp";

export default function Home() {
 return <main className={styles.root}>
  <div className={styles.navigation}><SiteNav active="home" /></div>
  <section className={styles.hero} aria-labelledby="home-title">
    <div className={styles.heroCopy}>
      <h1 id="home-title">MULTUM <span>AI</span></h1>
      <p className={styles.heroLabel}>ШКОЛА НЕЙРОСЕТЕЙ</p>
      <div className={styles.actions}>
        <a className={styles.primary} href="/courses/">Выбрать обучение</a>
        <a className={styles.secondary} href="https://multum-ai-platform.vercel.app/" target="_blank" rel="noopener noreferrer">Платформа</a>
      </div>
    </div>
    <figure className={styles.heroArt}><img src={originalHero} alt="Основательницы MULTUM AI" fetchPriority="high" decoding="async"/></figure>
  </section>
  <HomeOverview/>
  <PortfolioContent editorial/>
  <section className={styles.section+" "+styles.split+" "+styles.splitReverse} aria-labelledby="editorial-services-title">
    <div className={styles.copy}><span className={styles.eyebrow}>Услуги</span><h2 className={styles.title} id="editorial-services-title">Создаём. Воплощаем.</h2><p>От креативного контента до комплексной автоматизации бизнеса.</p><a className={styles.textLink} href="/services/">Подробнее об услугах <span aria-hidden="true">↗</span></a></div>
    <figure className={styles.photo+" "+styles.photoWide}><img src={serviceVisual} alt="Архитектурный визуал из портфолио MULTUM AI" loading="lazy" decoding="async"/></figure>
  </section>
  <section className={styles.section+" "+styles.contact} aria-labelledby="editorial-contact-title">
    <h2 className={styles.title} id="editorial-contact-title">Нужна помощь с выбором курса?</h2>
    <div className={styles.copy}><p>Обсудим ваши цели и подходящий формат обучения.</p><a className={styles.primary} href={contact}>Консультация</a></div>
  </section>
 </main>;
}
