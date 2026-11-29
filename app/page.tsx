import SiteNav from "./components/SiteNav";
import AboutContent from "./components/AboutContent";
import CoursesContent from "./components/CoursesContent";

export default function Home() {
 return <main className="site-background home-page multum-editorial">
  <SiteNav active="home" />
  <section className="school-opening editorial-shell" aria-labelledby="home-title">
   <div className="school-campaign" data-header-theme="light" data-signature-depth="hero">
    <div className="school-campaign-art"><img src="/images/%D0%92%D0%B7%D0%B3%D0%BB%D1%8F%D0%B4%20%D1%81%D0%BA%D0%B2%D0%BE%D0%B7%D1%8C%20%D0%BE%D1%80%D0%B0%D0%BD%D0%B6%D0%B5%D0%B2%D1%8B%D0%B5%20%D0%B2%D0%BE%D0%BB%D0%BD%D1%8B.png" alt="Основательницы MULTUM AI" fetchPriority="high" decoding="async"/></div>
    <div className="school-campaign-copy"><span className="signature-hero-ghost" aria-hidden="true">AI</span>
     <p className="editorial-kicker">MULTUM AI / EDUCATION</p>
     <h1 id="home-title">MULTUM <span>AI</span></h1>
     <p className="school-campaign-label">Школа нейросетей</p><p className="signature-slogan">Мыслить <span>|</span> Создавать <span>|</span> Опережать</p>
     <p className="school-campaign-description">Образовательная платформа по нейросетям, автоматизациям и AI-продуктам.</p>
     <div className="editorial-actions"><a className="editorial-primary" href="#advisor">Выбрать обучение</a><a className="editorial-secondary" href="https://multum-ai-platform.vercel.app/" target="_blank" rel="noopener noreferrer">Смотреть возможности <span aria-hidden="true">↗</span></a></div>
    </div>
    <div className="school-campaign-links" data-header-theme="dark"><a href="#directions"><span>01</span><div><b>Обучение</b><small>Выберите направление</small></div><i aria-hidden="true">↗</i></a><a href="/portfolio/"><span>02</span><div><b>Портфолио</b><small>Посмотрите возможности AI</small></div><i aria-hidden="true">↗</i></a><a href="/services/#project-lab"><span>03</span><div><b>AI-студия</b><small>Рассчитайте свой проект</small></div><i aria-hidden="true">↗</i></a></div>
   </div>
  </section>
  <div className="courses-page courses-embedded" id="courses" aria-label="Курсы MULTUM AI"><CoursesContent embedded afterPortfolio={<div className="home-about editorial-about" id="about" aria-labelledby="about-title"><AboutContent embedded /></div>} /></div>
 </main>;
}
