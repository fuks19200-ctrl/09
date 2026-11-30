import {readFileSync,writeFileSync,existsSync} from "node:fs";
const file="out/_headers";
if(!existsSync("out/index.html"))throw Error("Build static export before preparing preview");
const block=[
"# BEGIN MULTUM PREVIEW ONLY",
"/*",
"  X-Robots-Tag: noindex, nofollow",
"  Content-Security-Policy: connect-src 'self'; form-action 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
"  X-Content-Type-Options: nosniff",
"  Referrer-Policy: no-referrer",
"# END MULTUM PREVIEW ONLY"
].join("\n");
const existing=existsSync(file)?readFileSync(file,"utf8"):"";
const clean=existing.replace(/# BEGIN MULTUM PREVIEW ONLY[\s\S]*?# END MULTUM PREVIEW ONLY\n?/g,"").trim();
if(/X-Robots-Tag:\s*noindex|Content-Security-Policy:/i.test(clean))throw Error("Conflicting existing headers; rebuild or review before publishing");
writeFileSync(file,(clean?clean+"\n\n":"")+block+"\n");
console.log("Preview-only network restrictions and noindex prepared.");
