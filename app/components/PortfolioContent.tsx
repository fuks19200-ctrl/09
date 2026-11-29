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

// Temporarily unpublish these collections without removing original assets.
const hiddenThemes = new Set(["animals","digital","motion","design"]);

export default function PortfolioContent({ standalone = false }: { standalone?: boolean }) {
  const legacyThemes = ["digital","design","architecture","beauty","motion","portrait","portrait","design","fashion","digital","fashion","digital","animals","motion","motion"];
  const existingCards = portfolioAssets.filter(([file])=>existsSync(join(process.cwd(),"public","images",file)))
    .map(([file,title,category])=>({src:"/images/"+encodeURIComponent(file),title,category,theme:legacyThemes[portfolioAssets.findIndex(row=>row[0]===file)]||category,featured:false,moving:file.endsWith(".gif")}));
  // Only render assets present in the deployment. Missing uploads never break the page.
  const uploads = uploadedPortfolioAssets.flatMap(({file,title,category,featured})=> {
    const directory = existsSync(join(process.cwd(),"public","images","multum-portfolio-upload",file)) ? "multum-portfolio-upload/" : "";
    if (!existsSync(join(process.cwd(),"public","images",directory,file))) return [];
    return [{src:"/images/"+directory+encodeURIComponent(file),title,category,featured,theme:file==="multum-work-drinks-05.webp"?"art":file.match(/^multum-work-(.+)-\d+\.webp$/)?.[1]||category,moving:false}];
  });
  const publishedUploads = uploads.filter(card=>!hiddenThemes.has(card.theme));
  const publishedExisting = existingCards.filter(card=>!hiddenThemes.has(card.theme));
  const featured = publishedUploads.filter(card=>card.featured);
  const order=["automotive","beauty","architecture","fashion","electronics","drinks","art","jewelry","interiors","portrait","animals","digital","motion","design"];
  const groups=order.map(theme=>[...publishedUploads,...publishedExisting].filter(card=>card.theme===theme));
  const cards:Array<(typeof groups)[number][number]>=[];
  // Interleave themes until exhausted. Prefer a different theme to the last
  // two whenever possible, including the final items of longer collections.
  const remaining=groups.map(group=>[...group]);
  while(remaining.some(group=>group.length)){
    const recent=cards.slice(-2).map(card=>card.theme);
    const candidates=remaining.filter(group=>group.length).sort((a,b)=>b.length-a.length);
    const group=candidates.find(g=>!recent.includes(g[0].theme))||candidates.find(g=>g[0].theme!==recent[recent.length-1])||candidates[0];
    const item=group.shift();if(item)cards.push(item);
  }
  const covers = featured.length ? order.flatMap(theme=>featured.filter(card=>card.theme===theme)) : publishedExisting;
  // Keep the selected covers first, supplement with distinct stills to fill
  // a complete animated viewport without recycling the same images nearby.
  const coverSet=new Set(covers.map(card=>card.src));
  const showcase=[...covers.filter(card=>!card.moving),...cards.filter(card=>!card.moving&&!coverSet.has(card.src))].slice(0,30);
  const previews=showcase.slice(0,3);
  return <section id="portfolio" className={"portfolio-section portfolio-section--live"+(standalone?" portfolio-section--standalone":"")} aria-labelledby="portfolio-title">
      {standalone||previews.length<3?<PortfolioCarousel cards={showcase} standalone={standalone}/>:<div className="editorial-shell campaign-portfolio"><header className="campaign-center-head"><p className="editorial-kicker">MULTUM AI — PORTFOLIO</p><h2 id="portfolio-title">Идеи становятся <em>реальностью.</em></h2><p>От первого промпта до готового продукта.</p></header><div className="campaign-projects">{previews.map(card=><a key={card.src} href={"/portfolio/?collection="+encodeURIComponent(card.theme)+"#all-projects"} className="campaign-project"><img src={card.src} alt="" loading="lazy" decoding="async"/><span>{card.title}</span><i aria-hidden="true">↗</i></a>)}</div><div className="campaign-portfolio-actions"><a className="editorial-primary" href="/portfolio/#all-projects">Все работы <span aria-hidden="true">↗</span></a><a className="editorial-secondary" href="/courses/#directions">Направления обучения</a></div></div>}
      {standalone && <PortfolioGallery cards={cards}/>}
    </section>;
}
