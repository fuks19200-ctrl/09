import ResponsiveImage from "./components/ResponsiveImage";
import SiteNav from "./components/SiteNav";
import SiteFooter from "./components/SiteFooter";
import EditorialPhoto from "./components/EditorialPhoto";
import {seo} from "./data/seo";
export const metadata=seo("MULTUM AI — школа нейросетей","Обучение нейросетям: создание контента, дизайн, видео, разработка и автоматизация.","/");
import HomeOverview from "./components/HomeOverview";
import PortfolioContent from "./components/PortfolioContent";
import {contact} from "./data/courses";
import styles from "./components/EditorialHome.module.css";

const originalHero="/images/multum-study-hero.png";
const serviceVisual="/images/multum-portfolio-upload/multum-work-electronics-02.webp";

export default function Home() {
 return <main className={styles.root+" "+styles.homeRoot}>
  <a className={styles.skipLink} href="#page-content">К содержанию</a><SiteNav active="home" editorial/>
  <section id="page-content" tabIndex={-1} className={styles.hero} data-rhythm="attraction" data-attention-scope="hero" aria-labelledby="home-title">
    <div className={styles.heroCopy}>
      <h1 id="home-title" data-attention="V1">MULTUM <span>AI</span></h1>
      <p className={styles.heroSlogan}>Мыслить | Создавать | Опережать</p>
      <p className={styles.heroLabel} data-attention="V3">ШКОЛА НЕЙРОСЕТЕЙ</p>
      <div className={styles.actions}>
        <a className={styles.primary} data-attention="V2" href="/courses/">Выбрать обучение</a>
        <a className={styles.secondary} href="https://multum-ai-platform.vercel.app/" target="_blank" rel="noopener noreferrer">Платформа</a>
      </div>
    </div>
    <figure className={styles.heroArt} data-attention="V5"><EditorialPhoto variant="study-hero" sizes="100vw" src={originalHero} alt="Рука с ручкой, открытый блокнот и ноутбук в тёплом солнечном свете" fetchPriority="high" decoding="async"/></figure>
  </section>
  <HomeOverview/>
  <PortfolioContent editorial/>
  <section className={styles.section+" "+styles.split+" "+styles.splitReverse+" "+styles.servicesTeaser} data-rhythm="proof" data-grid="editorial" aria-labelledby="editorial-services-title">
    <div className={styles.copy}><span className={styles.eyebrow}>Услуги</span><h2 className={styles.title} id="editorial-services-title">Создаём. Воплощаем.</h2><p>От креативного контента до комплексной автоматизации бизнеса.</p><a className={styles.textLink} href="/services/">Подробнее об услугах <span aria-hidden="true">↗</span></a></div>
    <figure className={styles.photo+" "+styles.servicesVisual}><ResponsiveImage sizes="(max-width: 767px) 90vw, 42vw" src={serviceVisual} alt="Рекламный AI-визуал: чёрные наушники в оранжевом свете" loading="lazy" decoding="async"/></figure>
  </section>
  <section className={styles.section+" "+styles.contact+" "+styles.homeContact} data-rhythm="decision" aria-labelledby="editorial-contact-title">
    <h2 className={styles.title} id="editorial-contact-title">Нужна помощь с выбором курса?</h2>
    <div className={styles.copy}><p>Обсудим ваши цели и подходящий формат обучения.</p><a className={styles.primary} data-attention="V2" href={contact}>Консультация</a></div>
  </section>
  <SiteFooter/>
 </main>;
}
