import { existsSync } from "node:fs";
import { join } from "node:path";
import PortfolioCarousel from "./PortfolioCarousel";
import PortfolioGallery from "./PortfolioGallery";
import { uploadedPortfolioAssets } from "../data/portfolio-upload";

const portfolioAssets = [
  ["Ноутбук с лендингом MULTUM.AI.png","Лендинг MULTUM.AI","digital"],
  ["Взгляд сквозь оранжевые волны.png","MULTUM AI — визуальная концепция","design"],
  ["5206392513818729506.jpg","Архитектура","visual"],
  ["creative-01.png","Парфюмерия","design"],
  ["3d-dog.gif","Золотистый ретривер","motion"],
  ["Serenität im orangefarbenen Sonnenlicht.png","Солнечный свет","visual"],
  ["Рыжеволосая в оливковой куртке.png","Портрет","visual"],
  ["ai-design.webp","AI-дизайн","design"],
  ["Модный дуэт в стиле M.png","Fashion-визуал","visual"],
  ["Современная игровая станция с неоновой гонкой.png","Игровая станция","digital"],
  ["Стильный дуэт в современной уличной одежде.png","Streetwear","visual"],
  ["Творческое рабочее место с кодом.png","Цифровые продукты","digital"],
  ["5206392513818729505.jpg","Коты у моря","visual"],
  ["3d-wall.gif","3D-анимация","motion"],
  ["3d-tv.gif","3D-телевизор","motion"],
] as const;

export default function PortfolioContent({ standalone = false }: { standalone?: boolean }) {
  const existingCards = portfolioAssets.filter(([file])=>existsSync(join(process.cwd(),"public","images",file)))
    .map(([file,title,category])=>({src:"/images/"+encodeURIComponent(file),title,category,moving:file.endsWith(".gif")}));
  // Only render assets present in the deployment. Missing uploads never break the page.
  const uploads = uploadedPortfolioAssets.flatMap(({file,title,category,featured})=> {
    const directory = existsSync(join(process.cwd(),"public","images","multum-portfolio-upload",file)) ? "multum-portfolio-upload/" : "";
    if (!existsSync(join(process.cwd(),"public","images",directory,file))) return [];
    return [{src:"/images/"+directory+encodeURIComponent(file),title,category,featured,moving:false}];
  });
  const featured = uploads.filter(card=>card.featured);
  const cards = [...uploads,...existingCards];
  const showcase = featured.length ? featured : existingCards;
  return <section id="portfolio" className={"portfolio-section portfolio-section--live"+(standalone?" portfolio-section--standalone":"")} aria-labelledby="portfolio-title">
      <PortfolioCarousel cards={showcase} standalone={standalone}/>
      {standalone && <PortfolioGallery cards={cards}/>}
    </section>;
}
