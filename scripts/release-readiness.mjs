import {Resolver} from "node:dns/promises";
const domain="multum.online",production="https://"+domain,endpoint="https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/submit-order";
const preview=process.argv[2];
if(!preview||!/^https:\/\/[a-z0-9-]+-09\.fuks19200\.workers\.dev\/?$/.test(preview))throw Error("Pass the exact Cloudflare version preview URL");
const origin=new URL(preview).origin;
const resolver=new Resolver({timeout:3000,tries:1});resolver.setServers(["1.1.1.1","8.8.8.8"]);
async function result(fn){try{return await fn();}catch(e){return {error:e.code||e.cause?.code||e.message};}}
async function http(url){const r=await fetch(url,{redirect:"follow",signal:AbortSignal.timeout(10000)});const h=await r.text();return {status:r.status,robots:r.headers.get("x-robots-tag"),csp:r.headers.get("content-security-policy"),canonical:h.match(/<link rel="canonical" href="([^"]+)"/)?.[1]||null};}
async function cors(origin){const r=await fetch(endpoint,{method:"OPTIONS",headers:{Origin:origin,"Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"content-type"},signal:AbortSignal.timeout(10000)});return {status:r.status,allowOrigin:r.headers.get("access-control-allow-origin")};}
const [ns,a,publicHttp,previewHttp,productionCors,previewCors]=await Promise.all([result(()=>resolver.resolveNs(domain)),result(()=>resolver.resolve4(domain)),result(()=>http(production)),result(()=>http(origin)),result(()=>cors(production)),result(()=>cors(origin))]);
const report={domain,origin,dns:{ns,a},publicHttp,previewHttp,productionCors,previewCors,checks:{productionReachable:publicHttp.status===200,productionCORS:productionCors.status===204&&productionCors.allowOrigin===production,previewNoindex:/noindex/i.test(previewHttp.robots||""),previewNetworkRestricted:/connect-src\s+'self'/.test(previewHttp.csp||"")&&/form-action\s+'none'/.test(previewHttp.csp||""),previewCanonical:previewHttp.canonical===production+"/",previewCORS:previewCors.status===204&&previewCors.allowOrigin===origin}};
console.log(JSON.stringify(report,null,2));if(!report.checks.productionReachable||!report.checks.productionCORS||!report.checks.previewNoindex||!report.checks.previewCanonical||!report.checks.previewNetworkRestricted)process.exitCode=1;
