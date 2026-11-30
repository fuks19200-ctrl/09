// Read-only route acceptance for a published Cloudflare version. No credentials or POST requests.
import {readdirSync,readFileSync} from "node:fs";
import {join,relative} from "node:path";
const base=process.argv[2]?.replace(/\/$/,"");
if(!base||!/^https:\/\/[a-z0-9-]+-09\.fuks19200\.workers\.dev$/.test(base))throw Error("Pass exact version preview URL");
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
const routes=walk("out").filter(x=>x.endsWith("/index.html")).map(x=>"/"+relative("out",x).replace(/index\.html$/,"")).sort();
const report=[];
async function check(path,expected,errorDocument=false){try{const r=await fetch(base+path,{redirect:"manual",signal:AbortSignal.timeout(15000)});const body=await r.text();const robots=r.headers.get("x-robots-tag")||"";const csp=r.headers.get("content-security-policy")||"";const canon=body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];const pass=r.status===expected&&/noindex/i.test(robots)&&csp.includes("connect-src 'self'")&&csp.includes("form-action 'none'")&&(errorDocument||expected===404||canon==="https://multum.online"+path);return {path,status:r.status,expected,pass};}catch(e){return {path,error:e.message,expected,pass:false};}}
for(let i=0;i<routes.length;i+=8)report.push(...await Promise.all(routes.slice(i,i+8).map(p=>check(p,200,p==="/404/"))));
report.push(await check("/__multum_acceptance_missing__/",404));
const failed=report.filter(x=>!x.pass);
console.log(JSON.stringify({version:base,checked:report.length,passed:report.length-failed.length,failed,report},null,2));
if(failed.length)process.exitCode=1;
