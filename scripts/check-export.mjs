import {existsSync, readdirSync, readFileSync, statSync} from "node:fs";
import {resolve, join, relative, extname} from "node:path";

const root=resolve("out");
if(!existsSync(root)) throw new Error("Static export not found: out/");
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(dir,entry.name)):[join(dir,entry.name)]);}
const pages=walk(root).filter(path=>path.endsWith(".html"));
const failures=new Set();
let checked=0, responsiveChecked=0;
function decoded(value){try{return decodeURIComponent(value.replaceAll("&amp;","&"));}catch{return value;}}
for(const page of pages){
 const html=readFileSync(page,"utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"");
 const regular=[...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)].map(m=>m[1]);
 const responsive=[...html.matchAll(/\bsrcset=["']([^"']+)["']/gi)].flatMap(m=>m[1].split(",").map(s=>s.trim().split(/\s+/)[0])).filter(s=>s.startsWith("/"));
 responsiveChecked+=responsive.length;
 for(const raw of [...regular,...responsive]){
  if(!raw.startsWith("/")||raw.startsWith("//"))continue;
  const path=decoded(raw.split(/[?#]/)[0]);
  if(path.startsWith("/api/"))continue;
  const target=resolve(root,"."+path);
  if(target!==root&&!target.startsWith(root+"/")){failures.add("Invalid path: "+raw);continue;}
  checked++;
  const valid=existsSync(target)&&(statSync(target).isFile()||existsSync(join(target,"index.html")))||(!extname(target)&&existsSync(target+".html"));
  if(!valid)failures.add(relative(root,page)+" → "+raw);
 }
}
if(failures.size){console.error([...failures].join("\n"));throw new Error("Export validation failed: "+failures.size+" unresolved internal references");}
console.log("Export validation passed: "+pages.length+" HTML pages, "+checked+" local link/image references (including "+responsiveChecked+" responsive candidates).");
const sitemap=readFileSync(join(root,"sitemap.xml"),"utf8");const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
for(const raw of urls){const url=new URL(raw);const file=join(root,decodeURIComponent(url.pathname),"index.html");if(!existsSync(file))throw Error("Sitemap page missing: "+url.pathname);const html=readFileSync(file,"utf8");if(!html.includes('rel="canonical" href="'+raw+'"')&&!html.includes('href="'+raw+'" rel="canonical"'))throw Error("Canonical mismatch: "+url.pathname);if(!/<title>[^<]+<\/title>/.test(html)||!/<meta name="description" content="[^"]+"/.test(html))throw Error("Metadata missing: "+url.pathname);}
if(urls.some(u=>new URL(u).pathname.startsWith("/account")))throw Error("Account must not be in sitemap");
console.log("SEO validation passed: "+urls.length+" sitemap routes with canonical and metadata.");
