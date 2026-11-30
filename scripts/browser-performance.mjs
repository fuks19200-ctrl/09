import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdir,writeFile} from "node:fs/promises";
const preview=process.env.MULTUM_QA_PREVIEW;
if(preview&&!/^https:\/\/[a-z0-9-]+-09\.fuks19200\.workers\.dev\/?$/.test(preview))throw Error("Unexpected preview origin");
const base=preview||"http://127.0.0.1:4174";
const server=preview?null:spawn("python3",["-m","http.server","4174","--bind","127.0.0.1","--directory","out"],{stdio:"ignore"});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true});const report=[];
 for(const width of [390,1440])for(const path of ["/","/courses/","/lab/","/services/","/portfolio/","/account/"]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 await page.addInitScript(()=>{window.__multumPerf={lcp:null,cls:0,shifts:[]};let sessionStart=0,previous=0,score=0;try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__multumPerf.lcp=e.startTime;}).observe({type:"largest-contentful-paint",buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput){if(!sessionStart||e.startTime-previous>1000||e.startTime-sessionStart>5000){sessionStart=e.startTime;score=0;}score+=e.value;previous=e.startTime;window.__multumPerf.cls=Math.max(window.__multumPerf.cls,score);window.__multumPerf.shifts.push({value:e.value,time:e.startTime,sources:e.sources?.map(s=>s.node?.nodeName)});}}).observe({type:"layout-shift",buffered:true});}catch{}});
 const r=await page.goto(base+path,{waitUntil:"load",timeout:30000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1000);
 const metrics=await page.evaluate(()=>({lcp:window.__multumPerf.lcp,cls:window.__multumPerf.cls,shifts:window.__multumPerf.shifts,jsBytes:performance.getEntriesByType("resource").filter(x=>x.name.includes(".js")).reduce((s,x)=>s+x.transferSize,0),imageBytes:performance.getEntriesByType("resource").filter(x=>/\.(webp|avif|png|jpe?g|gif)(\?|$)/i.test(x.name)).reduce((s,x)=>s+x.transferSize,0),overflow:document.documentElement.scrollWidth>innerWidth+1,brokenImages:[...document.images].filter(x=>x.complete&&!x.naturalWidth).length}));
 // Capture metrics before scrolling/forcing lazy loading. Visual evidence is separate.
 await page.evaluate(async()=>{
  for(const image of document.images)if(image.loading==="lazy")image.loading="eager";
  await Promise.race([Promise.allSettled([...document.images].map(image=>image.decode())),new Promise(resolve=>setTimeout(resolve,8000))]);
 });
 const visual=await page.evaluate(()=>({images:document.images.length,unresolvedImages:[...document.images].filter(x=>!x.complete||!x.naturalWidth).map(x=>x.getAttribute("src"))}));
 report.push({path,width,status:r?.status(),...metrics,visual,errors});await mkdir("test-results/performance",{recursive:true});await page.screenshot({path:"test-results/performance/"+width+path.replaceAll("/","-")+".png",fullPage:true});await page.close();}
 await writeFile("test-results/performance/report.json",JSON.stringify({origin:base,kind:"single lab runs, reduced motion, no real API, not field CWV",report},null,2));console.log(JSON.stringify(report));if(report.some(x=>x.status!==200||x.overflow||x.errors.length||x.brokenImages||x.visual.unresolvedImages.length||x.cls>0.1))process.exitCode=1;
}finally{await browser?.close();server?.kill();}
