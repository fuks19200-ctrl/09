import SiteNav from "./components/SiteNav";
import HomeOverview from "./components/HomeOverview";
import PortfolioContent from "./components/PortfolioContent";
import {contact} from "./data/courses";

export default function Home() {
 return <main className="site-background home-page multum-editorial">
  <SiteNav active="home" />
  <section className="school-opening editorial-shell" aria-labelledby="home-title">
   <div className="school-campaign" data-header-theme="light" data-signature-depth="hero">
    <div className="school-campaign-art"><img src="/images/%D0%92%D0%B7%D0%B3%D0%BB%D1%8F%D0%B4%20%D1%81%D0%BA%D0%B2%D0%BE%D0%B7%D1%8C%20%D0%BE%D1%80%D0%B0%D0%BD%D0%B6%D0%B5%D0%B2%D1%8B%D0%B5%20%D0%B2%D0%BE%D0%BB%D0%BD%D1%8B.png" alt="Основательницы MULTUM AI" fetchPriority="high" decoding="async"/></div>
    <div className="school-campaign-copy">
     <p className="editorial-kicker">MULTUM AI / EDUCATION</p>
     <h1 id="home-title">MULTUM <span>AI</span></h1>
     <p className="school-campaign-label">Школа нейросетей</p><p className="signature-slogan">Мыслить <span>|</span> Создавать <span>|</span> Опережать</p>
     <p className="school-campaign-description">Образовательная платформа по нейросетям, автоматизациям и AI-продуктам.</p>
     <div className="editorial-actions"><a className="editorial-primary" href="/courses/#programs">Выбрать программу <span aria-hidden="true">→</span></a><a className="editorial-secondary" href="https://multum-ai-platform.vercel.app/" target="_blank" rel="noopener noreferrer">Смотреть возможности <span aria-hidden="true">↗</span></a></div>
    </div>
    <div className="school-campaign-links" data-header-theme="light"><a href="#directions"><span>01</span><div><b>Обучение</b><small>Выберите направление</small></div><i aria-hidden="true">↗</i></a><a href="/portfolio/"><span>02</span><div><b>Портфолио</b><small>Посмотрите возможности AI</small></div><i aria-hidden="true">↗</i></a><a href="/services/#project-lab"><span>03</span><div><b>AI-студия</b><small>Рассчитайте свой проект</small></div><i aria-hidden="true">↗</i></a></div>
   </div>
  </section>
  <HomeOverview/>
  <PortfolioContent/>
  <section className="editorial-shell reference-services" aria-labelledby="home-services-title"><div><p className="reference-tag">УСЛУГИ</p><h2 id="home-services-title">Создаём. <em>Воплощаем.</em></h2><p>От креативного контента до комплексной автоматизации бизнеса.</p><a className="reference-text-link" href="/services/">Подробнее об услугах <span aria-hidden="true">→</span></a></div><div className="reference-service-art" aria-hidden="true"><img src="/images/multum-portfolio-upload/multum-work-automotive-01.webp" alt="" loading="lazy"/><img src="/images/multum-portfolio-upload/multum-work-art-02.webp" alt="" loading="lazy"/><img src="/images/multum-portfolio-upload/multum-work-beauty-03.webp" alt="" loading="lazy"/></div></section>
  <section className="editorial-shell reference-contact" aria-labelledby="home-contact-title"><div className="reference-contact-panel" data-header-theme="dark"><h2 id="home-contact-title">Нужна помощь<br/>с выбором <em>курса?</em></h2><div><p>Обсудим ваши цели и подходящий формат обучения.</p><a className="editorial-primary" href={contact}>Консультация <span aria-hidden="true">→</span></a></div></div></section>
 </main>;
}
