import SiteNav from "./components/SiteNav";
import AboutContent from "./components/AboutContent";
import CoursesContent from "./components/CoursesContent";

export default function Home() {
  return (
    <main className="site-background home-page">
      <section className="home-hero home-hero--editorial" aria-labelledby="home-title">
        <SiteNav active="home" />
        <div className="home-hero-art" aria-hidden="true" />
        <div className="home-hero-inner">
          <div className="brand-lockup">
            <h1 id="home-title" className="brand-lockup__title">MULTUM{" "}<span>AI</span></h1>
            <p className="home-school-label">Школа нейросетей</p>
            <p className="home-hero-description">Образовательная платформа по нейросетям, автоматизациям и AI-продуктам</p>
            <div className="home-hero-actions">
              <a className="button home-hero-primary" data-glass="orange" href="#programs">Выбрать программу <span className="home-hero-action-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span></a>
              <a className="button home-hero-secondary" data-glass="white" href="https://multum-ai-platform.vercel.app/" target="_blank" rel="noopener noreferrer"><span className="home-hero-action-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 5 12 7-12 7z"/></svg></span><span>Смотреть<br/> возможности</span></a>
            </div>
          </div>
        </div>
      </section>
      <div className="ribbon-flow">
      <div className="home-about" id="about" aria-labelledby="about-title">
        <AboutContent embedded />
      </div>
      <div className="courses-page courses-embedded" id="courses" aria-label="Курсы MULTUM AI">
        <CoursesContent embedded />
      </div>
      </div>
    </main>
  );
}
