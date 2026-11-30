import {existsSync, readdirSync, readFileSync, statSync} from "node:fs";
import {resolve, join, relative, extname} from "node:path";

const root=resolve("out");
if(!existsSync(root)) throw new Error("Static export not found: out/");
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(dir,entry.name)):[join(dir,entry.name)]);}
const pages=walk(root).filter(path=>path.endsWith(".html"));
const failures=new Set();
let checked=0;
function decoded(value){try{return decodeURIComponent(value.replaceAll("&amp;","&"));}catch{return value;}}
for(const page of pages){
 const html=readFileSync(page,"utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"");
 for(const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)){
  const raw=match[1];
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
console.log("Export validation passed: "+pages.length+" HTML pages, "+checked+" local link/image references.");
