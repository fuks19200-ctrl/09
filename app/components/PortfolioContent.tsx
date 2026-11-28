import { existsSync } from "node:fs";
import { join } from "node:path";
import PortfolioCarousel from "./PortfolioCarousel";

const portfolioAssets = [
  ["Ноутбук с лендингом MULTUM.AI.png","Лендинг MULTUM.AI"],
  ["5206392513818729506.jpg","Архитектура"],
  ["5206392513818729505.jpg","Коты у моря"],
  ["Serenität im orangefarbenen Sonnenlicht.png","Солнечный свет"],
  ["Рыжеволосая в оливковой куртке.png","Портрет"],
  ["creative-01.png","Парфюмерия"],
  ["ai-design.webp","AI-дизайн"],
  ["Модный дуэт в стиле M.png","Fashion-визуал"],
  ["Современная игровая станция с неоновой гонкой.png","Игровая станция"],
  ["Стильный дуэт в современной уличной одежде.png","Streetwear"],
  ["Творческое рабочее место с кодом.png","Цифровые продукты"],
  ["Взгляд сквозь оранжевые волны.png","MULTUM AI — визуальная концепция"],
  ["3d-dog.gif","3D-модель: золотистый ретривер"],
  ["3d-wall.gif","3D-анимация"],
  ["3d-tv.gif","3D-телевизор"],
];

export default function PortfolioContent({ standalone = false }: { standalone?: boolean }) {
  const cards = portfolioAssets.filter(([file])=>existsSync(join(process.cwd(),"public","images",file)))
    .map(([file,title])=>({src:"/images/"+encodeURIComponent(file),title,moving:file.endsWith(".gif")}));
  return <section id="portfolio" className={"portfolio-section portfolio-section--live"+(standalone?" portfolio-section--standalone":"")} aria-labelledby="portfolio-title">
      <PortfolioCarousel cards={cards} standalone={standalone}/>
      {standalone && <div className="portfolio-live-catalog" id="all-projects">
        <p className="portfolio-live-kicker">MULTUM AI / SELECTED WORK</p>
        <h2>Все работы</h2>
        <div className="portfolio-live-grid">
          {cards.map(card=><a key={card.src} href={card.src} target="_blank" rel="noopener noreferrer" className="portfolio-live-project">
            <img src={card.src} alt={card.title} loading="lazy" decoding="async"/>
            <span>{card.title}<span aria-hidden="true">↗</span></span>
          </a>)}
        </div>
        <a className="portfolio-live-cta portfolio-live-cta--light" href="/courses/#directions">Выбрать направление обучения <span aria-hidden="true">↗</span></a>
      </div>}
    </section>;
}
