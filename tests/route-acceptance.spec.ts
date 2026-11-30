import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
const sitemap=readFileSync("out/sitemap.xml","utf8");
const routes=[...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname).concat("/account/"))].sort();
if(routes.length<50)throw Error("Expected complete exported site");
test.beforeEach(async({page})=>{
 await page.route("**/*",route=>{const u=new URL(route.request().url());return u.hostname==="127.0.0.1"||u.protocol==="data:"?route.continue():route.abort();});
});
for(const width of [390,1440])for(let start=0;start<routes.length;start+=10){
 const paths=routes.slice(start,start+10);
 test("all-route smoke "+width+"px "+(start+1)+"–"+(start+paths.length),async({page},info)=>{
  test.setTimeout(120000);
  await page.setViewportSize({width,height:width===390?844:900});
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
  for(const path of paths){
   await test.step(path,async()=>{
    errors.length=0;const response=await page.goto(path,{waitUntil:"load"});
    expect(response?.status(),path).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("main h1").first()).toBeVisible();
    await page.evaluate(()=>document.fonts.ready);
    const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,broken:[...document.images].filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth).map(i=>i.getAttribute("src"))}));
    expect(state.overflow,path+" overflow").toBe(false);
    expect(state.broken,path+" loaded images").toEqual([]);
    expect(errors,path+" JS errors").toEqual([]);
   });
  }
 });
}
