"use client";
import {useEffect} from "react";
export default function SignatureMotion(){
 useEffect(()=>{
  const fine=window.matchMedia("(min-width: 801px) and (hover: hover) and (pointer: fine)");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const surfaceSelector="[data-light-surface],.school-direction-card,.studio-cap-grid a,.editorial-primary,.studio-primary,.about-course-banner__button";
  let active:HTMLElement|null=null,frame=0,headerFrame=0,scanFrame=0;
  let x=50,y=50,tx=50,ty=50,dx=0,dy=0,tdx=0,tdy=0;
  let themes:HTMLElement[]=[],header:HTMLElement|null=null;
  const clear=()=>{if(active){active.removeAttribute("data-light-active");active.style.removeProperty("--light-x");active.style.removeProperty("--light-y");active.style.removeProperty("--depth-x");active.style.removeProperty("--depth-y");active=null;}if(frame)cancelAnimationFrame(frame);frame=0;};
  const animate=()=>{frame=0;if(!active||!fine.matches||reduced.matches){clear();return;}x+=(tx-x)*.18;y+=(ty-y)*.18;dx+=(tdx-dx)*.18;dy+=(tdy-dy)*.18;active.style.setProperty("--light-x",x.toFixed(2)+"%");active.style.setProperty("--light-y",y.toFixed(2)+"%");active.style.setProperty("--depth-x",dx.toFixed(2)+"px");active.style.setProperty("--depth-y",dy.toFixed(2)+"px");if(Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(dx-tdx)+Math.abs(dy-tdy)>.15)frame=requestAnimationFrame(animate);};
  const onMove=(e:PointerEvent)=>{if(e.pointerType!=="mouse"||!fine.matches||reduced.matches)return;const node=e.target instanceof Element?e.target.closest<HTMLElement>(surfaceSelector+",[data-signature-depth]"):null;if(node!==active){clear();if(!node)return;active=node;x=y=50;dx=dy=0;active.setAttribute("data-light-active","true");}if(!active)return;const rect=active.getBoundingClientRect();if(!rect.width||!rect.height)return;tx=Math.max(0,Math.min(100,(e.clientX-rect.left)/rect.width*100));ty=Math.max(0,Math.min(100,(e.clientY-rect.top)/rect.height*100));tdx=(tx-50)*.16;tdy=(ty-50)*.12;if(!frame)frame=requestAnimationFrame(animate);};
  const updateHeader=()=>{headerFrame=0;if(!header)return;const rect=header.getBoundingClientRect();const nav=header.querySelector<HTMLElement>(".site-nav");const nr=nav?.getBoundingClientRect();const px=nr&&nr.width>0?nr.left+nr.width/2:rect.left+rect.width/2;const py=rect.top+Math.min(rect.height/2,35);let theme="light";for(const el of themes){const b=el.getBoundingClientRect();if(px>=b.left&&px<=b.right&&py>=b.top+6&&py<=b.bottom-6)theme=el.dataset.headerTheme||"light";}if(header.dataset.signatureTheme!==theme)header.dataset.signatureTheme=theme;header.dataset.signatureCompact=window.scrollY>100?"true":"false";};
  const scheduleHeader=()=>{if(!headerFrame)headerFrame=requestAnimationFrame(updateHeader);};
  const observer=new IntersectionObserver(scheduleHeader,{threshold:[0,.05,.25,.75,1]});
  const scan=()=>{scanFrame=0;header=document.querySelector<HTMLElement>(".site-header");themes=Array.from(document.querySelectorAll<HTMLElement>("[data-header-theme]"));observer.disconnect();themes.forEach(el=>observer.observe(el));scheduleHeader();};
  const mutation=new MutationObserver(()=>{if(!scanFrame)scanFrame=requestAnimationFrame(scan);});mutation.observe(document.body,{childList:true,subtree:true});
  scan();document.addEventListener("pointermove",onMove,{passive:true});document.documentElement.addEventListener("pointerleave",clear);window.addEventListener("blur",clear);window.addEventListener("scroll",scheduleHeader,{passive:true});window.addEventListener("resize",scheduleHeader);fine.addEventListener("change",clear);reduced.addEventListener("change",clear);
  return()=>{clear();observer.disconnect();mutation.disconnect();document.removeEventListener("pointermove",onMove);document.documentElement.removeEventListener("pointerleave",clear);window.removeEventListener("blur",clear);window.removeEventListener("scroll",scheduleHeader);window.removeEventListener("resize",scheduleHeader);fine.removeEventListener("change",clear);reduced.removeEventListener("change",clear);if(headerFrame)cancelAnimationFrame(headerFrame);if(scanFrame)cancelAnimationFrame(scanFrame);};
 },[]);return null;
}
