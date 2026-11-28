import { existsSync } from "node:fs";
import { join } from "node:path";
import PortfolioCarousel from "./PortfolioCarousel";

const portfolioAssets = [
  ["Ноутбук с лендингом MULTUM.AI.png","Лендинг MULTUM.AI"],
  ["5206392513818729506.jpg","Архитектура"],
  ["5206392513818729505.jpg","Коты у моря"],
  ["Serenität im orangefarbenen Sonnenlicht.png","Солнечный свет"],
  ["Рыжеволосая в оливковой куртке.png","Портрет"],
  ["3d-dog.gif","3D-модель: золотистый ретривер"],
  ["creative-01.png","Парфюмерия"],
];

export default function PortfolioContent({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  const cards = portfolioAssets.map(([file,title]) => ({
    src: existsSync(join(process.cwd(),"public","images",file)) ? "/images/" + encodeURIComponent(file) : "",
    title
  }));
  return (
    <section id="portfolio" className={"portfolio-section portfolio-section--editorial" + (standalone ? " portfolio-section--standalone" : "")} aria-labelledby="portfolio-title">
      <div className="portfolio-inner">
        <header className="portfolio-heading">
          <div><p className="portfolio-eyebrow">MULTUM AI / ИЗБРАННЫЕ РАБОТЫ</p><Heading id="portfolio-title">Порт<span>фолио</span></Heading><p className="portfolio-intro-copy">Дизайн, видео, 3D-графика и цифровые продукты.</p></div>
        </header>
        <PortfolioCarousel cards={cards}/>
        {!standalone && <a className="portfolio-link portfolio-all-projects" href="/portfolio/">Все работы <span aria-hidden="true">↗</span></a>}
        {standalone && <a href="/courses/#directions" className="portfolio-link">Выбрать направление обучения <span aria-hidden="true">→</span></a>}
      </div>
    </section>
  );
}
