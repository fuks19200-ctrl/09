// Focused leak guard, not a complete security audit. Never print matched values.
import {execFileSync} from "node:child_process";
import {existsSync,readdirSync,readFileSync} from "node:fs";
import {join} from "node:path";
const textExt=/\.(?:[cm]?[jt]sx?|json|html|css|txt|md|ya?ml|toml|xml|jsonc|map|svg)$/i;
const tracked=execFileSync("git",["ls-files","-z"],{encoding:"utf8"}).split("\0").filter(Boolean);
const failures=new Set();let scanned=0;
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
if(!existsSync("out/index.html"))throw Error("Build out/ before running leak guard");
for(const f of [...tracked,...walk("out")]){
 if(/(^|\/)(?:\.env(?:$|\.)|credentials\.json$|[^/]+\.(?:pem|p12|pfx|key)$)/i.test(f)&&!f.endsWith(".example")){failures.add(f+" [credential filename]");continue;}
 if(!textExt.test(f)||!existsSync(f)||f==="scripts/check-public-secrets.mjs")continue;
 const s=readFileSync(f,"utf8");scanned++;
 const patterns=[["Supabase secret key",/sb_secret_[A-Za-z0-9_-]{20,}/],["private key",/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],["Telegram bot token",/\b\d{8,12}:[A-Za-z0-9_-]{30,}\b/],["GitHub token",/\b(?:ghp_|gho_|ghu_|ghs_|ghr_)[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/]];
 for(const [name,re] of patterns)if(re.test(s))failures.add(f+" ["+name+"]");
 for(const m of s.matchAll(/\beyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+/g)){
  try{const p=JSON.parse(Buffer.from(m[1],"base64url").toString("utf8"));if(p.role==="service_role")failures.add(f+" [privileged JWT]");}catch{}
 }
}
if(failures.size){console.error([...failures].join("\n"));process.exitCode=1;}else console.log("Public secret pattern scan passed: "+scanned+" text files; no matched privileged credential patterns.");
