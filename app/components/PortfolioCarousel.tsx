"use client";
import { useEffect, useRef, useState } from "react";
type Card = {src:string;title:string};
export default function PortfolioCarousel({cards}:{cards:Card[]}) {
  const [active,setActive] = useState(0);
  const count = cards.length;
  const stage = useRef<HTMLDivElement>(null);
  const gesture = useRef<{x:number;y:number}|null>(null);
  const change = (index:number) => {if(count) setActive(((index%count)+count)%count);};
  useEffect(()=>{
    const node=stage.current;if(!node||count<2)return;
    let last=0,delta=0;
    const onWheel=(event:WheelEvent)=>{
      // Horizontal trackpad/shift-wheel gestures only; never trap page scrolling.
      if(event.ctrlKey||event.metaKey||(!event.shiftKey&&Math.abs(event.deltaX)<=Math.abs(event.deltaY)))return;
      if(!event.cancelable)return;
      event.preventDefault();
      const now=performance.now();if(now-last>200)delta=0;
      delta+=(event.shiftKey?event.deltaY:event.deltaX)*(event.deltaMode===1?16:1);
      if(Math.abs(delta)>35&&now-last>250){const direction=delta>0?1:-1;setActive(i=>(i+direction+count)%count);last=now;delta=0;}
    };
    node.addEventListener("wheel",onWheel,{passive:false});
    return ()=>node.removeEventListener("wheel",onWheel);
  },[count]);
  if(!count)return null;
  const card=cards[active];
  return <div className="portfolio-editorial" role="region" aria-roledescription="карусель" aria-label="Работы MULTUM"
      onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();change(active+(e.key==="ArrowRight"?1:-1));}}}>
    <div className="portfolio-editorial-layout">
      <div className="portfolio-editorial-copy">
        <p className="portfolio-editorial-index">{String(active+1).padStart(2,"0")} <span>/ {String(count).padStart(2,"0")}</span></p>
        <h3 aria-live="polite">{card.title}</h3>
        {card.src&&<a data-glass="orange" className="portfolio-editorial-open" href={card.src} target="_blank" rel="noopener noreferrer">Смотреть работу <span aria-hidden="true">↗</span></a>}
        <div className="portfolio-editorial-controls">
          <button type="button" data-glass="white" aria-label="Предыдущая работа" onClick={()=>change(active-1)}>←</button>
          <button type="button" data-glass="white" aria-label="Следующая работа" onClick={()=>change(active+1)}>→</button>
        </div>
      </div>
      <div className="portfolio-editorial-stage" ref={stage} tabIndex={0} aria-label="Активная работа, листайте горизонтально или стрелками"
        onPointerDown={e=>{if(e.isPrimary&&e.button===0)gesture.current={x:e.clientX,y:e.clientY};}}
        onPointerUp={e=>{const start=gesture.current;gesture.current=null;if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))change(active+(dx<0?1:-1));}}
        onPointerCancel={()=>{gesture.current=null;}} onPointerLeave={()=>{gesture.current=null;}}>
        {card.src?<img key={card.src} src={card.src} alt={card.title} draggable={false} decoding="async"/>:<span>{card.title}</span>}
      </div>
    </div>
    <div className="portfolio-editorial-thumbs" role="group" aria-label="Выбрать проект">
      {cards.map((item,index)=><button key={item.title} type="button" className="portfolio-editorial-thumb" aria-current={active===index?"true":undefined} aria-label={item.title} onClick={()=>change(index)}>
        {item.src?<img src={item.src} alt="" loading="lazy" decoding="async" draggable={false}/>:<span>{item.title}</span>}
        <span className="portfolio-editorial-thumb-index">{String(index+1).padStart(2,"0")}</span>
      </button>)}
    </div>
  </div>;
}
