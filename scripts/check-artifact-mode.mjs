// Fail closed: verify a clean production candidate or restricted preview, never deploy.
import {existsSync,readFileSync} from "node:fs";
import {join} from "node:path";
const mode=process.argv[2],root=process.argv[3]||"out";
if(!["production","preview"].includes(mode))throw Error("Usage: node scripts/check-artifact-mode.mjs production|preview [export-directory]");
const read=p=>readFileSync(join(root,p),"utf8");
const h=existsSync(join(root,"_headers"))?read("_headers"):"";
const marker="# BEGIN MULTUM PREVIEW ONLY",end="# END MULTUM PREVIEW ONLY";
const restricted=/^\s*Content-Security-Policy:.*(?:connect-src\s+'self'\s*;|form-action\s+'none')/im;
const globalNoindex=/^\s*X-Robots-Tag:.*\bnoindex\b/im;
if(mode==="production"&&(h.includes(marker)||h.includes(end)||restricted.test(h)||globalNoindex.test(h)))throw Error("Preview-only headers found in production artifact; rebuild clean, never strip them in place");
if(mode==="preview"&&(!h.includes(marker)||!h.includes(end)||!globalNoindex.test(h)||!/connect-src\s+'self'\s*;/.test(h)||!/form-action\s+'none'/.test(h)))throw Error("Preview isolation headers missing");
const urls=[...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
if(!urls.length)throw Error("Empty sitemap");
function noindex(html){return /<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*\bnoindex\b/i.test(html)||/<meta\b[^>]*\bcontent=["'][^"']*\bnoindex\b[^"']*["'][^>]*\bname=["']robots["']/i.test(html);}
for(const u of urls){
 if(u.origin!=="https://multum.online"||u.pathname.startsWith("/account"))throw Error("Unexpected sitemap URL");
 const html=read(join(decodeURIComponent(u.pathname).replace(/^\//,""),"index.html"));
 if(noindex(html))throw Error("Indexable sitemap page has noindex metadata: "+u.pathname);
}
if(!noindex(read("account/index.html"))||!noindex(read("404/index.html")))throw Error("Account or error document must retain noindex metadata");
const robots=read("robots.txt");if(/^\s*Disallow:\s*\/\s*$/im.test(robots))throw Error("robots.txt blocks the entire site");
console.log(JSON.stringify({mode,sitemap:urls.length,accountNoindex:true,errorNoindex:true,previewHeaders:mode==="preview",result:"PASS"}));
