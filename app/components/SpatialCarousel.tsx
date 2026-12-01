"use client";
import {useEffect,useRef,useState} from "react";
import type {PointerEvent,MouseEvent,KeyboardEvent,CSSProperties} from "react";
import styles from "./SpatialCarousel.module.css";
export type SpatialItem={id:string;title:string;shortTitle:string;description:string;src:string;count:number};
const mod=(x:number,n:number)=>((x%n)+n)%n;
const distance=(x:number,n:number)=>mod(x+n/2,n)-n/2;
const mix=(values:number[],d:number)=>{const a=Math.min(values.length-1,Math.floor(d));return values[a]+((values[Math.min(a+1,values.length-1)]-values[a])*(d-a));};
export default function SpatialCarousel({items,initialId}:{items:SpatialItem[];initialId?:string}){
 const n=items.length;
 const initial=Math.max(0,initialId?items.findIndex(i=>i.id===initialId):Math.min(2,n-1));
 const [active,setActive]=useState(initial);
 const [paused,setPaused]=useState(false);
 const stage=useRef<HTMLDivElement>(null),root=useRef<HTMLElement>(null);
 const nodes=useRef<(HTMLAnchorElement|null)[]>([]);
 const position=useRef(initial),target=useRef(initial),velocity=useRef(0),frame=useRef(0),last=useRef(0);
 const reduced=useRef(false),onScreen=useRef(false),hover=useRef(false),focused=useRef(false),manualPause=useRef(false);
 const gesture=useRef<{id:number;x:number;y:number;lastX:number;lastT:number;start:number;v:number;moved:boolean}|null>(null);
 const suppress=useRef(0),wheel=useRef({sum:0,last:0}),lastInteraction=useRef(0);
 const paint=()=>{
  const el=stage.current;if(!el||!n)return;const w=el.clientWidth;const base=nodes.current[0]?.offsetWidth||w*.31;
  const mobile=w<600,tablet=w<900;
  const offsets=mobile?[0,.67,.99,1.3,1.55]:tablet?[0,.25,.43,.60,.75]:[0,.22,.345,.425,.55];
  const scales=mobile?[1,.77,.62,.48,.42]:[1,.76,.63,.54,.48];
  nodes.current.forEach((card,i)=>{if(!card)return;const d=distance(i-position.current,n),a=Math.abs(d);
   const x=Math.sign(d)*mix(offsets,a)*w,scale=mix(scales,a),y=(1-scale)*22;
   card.style.transform="translate3d(calc(-50% + "+x.toFixed(2)+"px),calc(-50% + "+y.toFixed(2)+"px),0) scale("+scale.toFixed(4)+")";
   card.style.zIndex=String(100-Math.round(a*20));
   card.style.opacity=String(Math.max(0,Math.min(1,(3.5-a)*4)));
   card.style.setProperty("--spatial-depth",String(Math.max(0,1-a/3.5)));
   const left=w/2+x-base*scale/2,right=left+base*scale;
   let textLeft=Math.max(0,-left),textRight=Math.max(0,right-w);
   if(a>=.55){
     const inner=Math.max(0,a-1),innerX=w/2+Math.sign(d)*mix(offsets,inner)*w,innerHalf=base*mix(scales,inner)/2;
     if(d>0)textLeft=Math.max(textLeft,innerX+innerHalf-left);
     else textRight=Math.max(textRight,right-innerX+innerHalf);
   }
   const visibleWidth=base*scale-textLeft-textRight;
   card.style.setProperty("--label-left",Math.min(83,textLeft/scale/base*100+6).toFixed(2)+"%");
   card.style.setProperty("--label-right",Math.min(83,textRight/scale/base*100+6).toFixed(2)+"%");
   card.dataset.labelSize=visibleWidth<65?"none":visibleWidth<145?"compact":"full";
   card.style.pointerEvents=a>3.32?"none":"auto";
  });
 };
 const animate=(t:number)=>{
  const dt=Math.min(.032,Math.max(.001,(t-(last.current||t-16))/1000));last.current=t;
  if(reduced.current){position.current=target.current;velocity.current=0;paint();frame.current=0;return;}
  const dx=target.current-position.current;
  velocity.current+=(dx*175-velocity.current*25)*dt;position.current+=velocity.current*dt;paint();
  if(Math.abs(dx)<.001&&Math.abs(velocity.current)<.012){position.current=target.current;velocity.current=0;paint();frame.current=0;last.current=0;}else frame.current=requestAnimationFrame(animate);
 };
 function go(value:number){
  if(!n)return;target.current=value;setActive(mod(Math.round(value),n));
  if(frame.current)cancelAnimationFrame(frame.current);
  frame.current=0;last.current=0;
  if(reduced.current){position.current=value;velocity.current=0;paint();}else frame.current=requestAnimationFrame(animate);
 }
 function select(index:number){lastInteraction.current=performance.now();go(target.current+distance(index-mod(target.current,n),n));}
 function step(dir:number){lastInteraction.current=performance.now();go(Math.round(target.current)+dir);}
 useEffect(()=>{
  if(!n)return;const el=stage.current;if(!el)return;
  const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
  const syncMotion=()=>{reduced.current=mq.matches;if(mq.matches){position.current=target.current;velocity.current=0;}paint();};
  syncMotion();mq.addEventListener("change",syncMotion);
  const resize=new ResizeObserver(paint);resize.observe(el);
  const observer=new IntersectionObserver(entries=>{onScreen.current=entries.some(e=>e.isIntersecting);},{threshold:.45});observer.observe(el);
  const wheelHandler=(event:WheelEvent)=>{if(event.ctrlKey)return;const d=event.shiftKey&&Math.abs(event.deltaX)<1?event.deltaY:event.deltaX;if(Math.abs(d)<Math.abs(event.deltaY)&&!event.shiftKey||Math.abs(d)<1)return;event.preventDefault();const now=performance.now();if(now-wheel.current.last>220)wheel.current.sum=0;wheel.current.sum+=d*(event.deltaMode===1?16:event.deltaMode===2?el.clientWidth:1);wheel.current.last=now;if(Math.abs(wheel.current.sum)>55&&now-lastInteraction.current>240){step(wheel.current.sum>0?1:-1);wheel.current.sum=0;}};
  el.addEventListener("wheel",wheelHandler,{passive:false});
  const timer=window.setInterval(()=>{if(!document.hidden&&onScreen.current&&!hover.current&&!focused.current&&!manualPause.current&&!gesture.current&&!reduced.current&&performance.now()-lastInteraction.current>4000)go(Math.round(target.current)+1);},4600);
  return()=>{window.clearInterval(timer);resize.disconnect();observer.disconnect();mq.removeEventListener("change",syncMotion);el.removeEventListener("wheel",wheelHandler);if(frame.current)cancelAnimationFrame(frame.current);};
 },[n]);
 function down(e:PointerEvent<HTMLDivElement>){
  if(e.button!==0||n<2)return;lastInteraction.current=performance.now();
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:performance.now(),start:position.current,v:0,moved:false};
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.moved){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture.current=null;return;}if(Math.abs(dx)<7)return;g.moved=true;try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;velocity.current=0;}
  const now=performance.now(),unit=Math.max(140,stage.current!.clientWidth*.205);
  const v=-(e.clientX-g.lastX)/unit/Math.max(.008,(now-g.lastT)/1000);g.v=g.v*.65+v*.35;g.lastX=e.clientX;g.lastT=now;
  position.current=g.start-dx/unit;paint();
 }
 function finish(e:PointerEvent<HTMLDivElement>,cancel=false){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;
  if(g.moved){suppress.current=performance.now()+400;const fresh=performance.now()-g.lastT<120?g.v:0;velocity.current=cancel?0:Math.max(-7,Math.min(7,fresh));go(Math.round(position.current+(cancel?0:Math.max(-1.6,Math.min(1.6,fresh*.15)))));}
 }
 function key(e:KeyboardEvent<HTMLElement>){if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowLeft"?-1:1);}else if(e.key==="Home"||e.key==="End"){e.preventDefault();select(e.key==="Home"?0:n-1);}}
 function click(e:MouseEvent){if(performance.now()<suppress.current){e.preventDefault();e.stopPropagation();}}
 if(!n)return null;
 return <section ref={root} data-spatial-collections className={styles.root} aria-roledescription="карусель" aria-label="Коллекции MULTUM" onKeyDown={key} onMouseEnter={()=>hover.current=true} onMouseLeave={()=>hover.current=false} onFocusCapture={()=>focused.current=true} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))focused.current=false;}}>
  <div className={styles.header}><span>CURATED COLLECTIONS</span><h3>Коллекции</h3></div>
  <div ref={stage} className={styles.stage} tabIndex={0} aria-label="Листайте коллекции стрелками, мышью или свайпом" onPointerDown={down} onPointerMove={move} onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)} onPointerLeave={e=>{if(gesture.current&&!gesture.current.moved)finish(e,true);}} onClickCapture={click} onDragStart={e=>e.preventDefault()}>
    {items.map((item,i)=>{const d=distance(i-initial,n);return <a key={item.id} ref={el=>{nodes.current[i]=el;}} className={styles.card} data-active={active===i?"true":"false"} data-slot={d} href={"/portfolio/collections/"+item.id+"/#collection-works"} aria-label={item.title+", "+item.count+" работ. Открыть коллекцию"} aria-current={active===i?"true":undefined} tabIndex={active===i?0:-1} draggable={false} style={{"--initial-slot":d} as CSSProperties}>
     <img src={item.src} alt="" draggable={false} loading={Math.abs(d)<=1?"eager":"lazy"} decoding="async" width={720} height={800}/>
     <span className={styles.shade}/>
     <span className={styles.copy}><span className={styles.mark}>AI / MULTUM</span><strong className={styles.fullTitle}>{item.title}</strong><strong className={styles.shortTitle}>{item.shortTitle}</strong><span className={styles.description}>{item.description}</span><span className={styles.count}>{item.count} работ</span></span>
     <span className={styles.open} aria-hidden="true">↗</span>
    </a>;})}
  </div>
  <div className={styles.footer}><strong>AI-продакшн<br/>для брендов<br/>и бизнеса</strong><div className={styles.progress} role="progressbar" aria-label="Позиция в карусели" aria-valuemin={1} aria-valuemax={n} aria-valuenow={active+1}><span style={{width:((active+1)/n*100)+"%"}}/></div><div className={styles.pagination} aria-label="Выбрать коллекцию">{items.map((item,i)=><button key={item.id} type="button" aria-label={"Выбрать: "+item.title} aria-pressed={i===active} onClick={()=>select(i)}>{String(i+1).padStart(2,"0")}</button>)}</div><button type="button" className={styles.pause} aria-label={paused?"Включить автопрокрутку":"Остановить автопрокрутку"} onClick={()=>{manualPause.current=!manualPause.current;setPaused(manualPause.current);lastInteraction.current=performance.now();}}>{paused?"▶":"Ⅱ"}</button></div>
 </section>;
}
