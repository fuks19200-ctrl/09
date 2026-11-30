// Read-only evidence register, never a deployment command or an authorization.
import {readFileSync} from "node:fs";
const file=new URL("../docs/launch-control.json",import.meta.url);
const r=JSON.parse(readFileSync(file,"utf8"));
const statuses=new Set(["PASS","FAIL","NOT TESTED","N/A"]);
if(r.schema_version!==1||!Array.isArray(r.gates)||!r.gates.length)throw Error("Invalid launch register");
const ids=new Set();
for(const g of r.gates){
 if(ids.has(g.id)||!statuses.has(g.status)||typeof g.required!=="boolean"||!g.owner||!g.evidence||!g.criterion)throw Error("Invalid gate: "+g.id);
 ids.add(g.id);
}
const blockers=r.gates.filter(g=>g.required&&g.status!=="PASS");
const counts=Object.fromEntries([...statuses].map(s=>[s,r.gates.filter(g=>g.status===s).length]));
console.log(JSON.stringify({candidate:r.candidate,recorded_on:r.recorded_on,decision:blockers.length?"HOLD":"EVIDENCE READY — owner approval and fresh revalidation still required",counts,blockers},null,2));
if(blockers.length)process.exitCode=1;
