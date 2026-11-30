import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {webcrypto} from "node:crypto";
import vm from "node:vm";
import ts from "typescript";
const src=ts.transpileModule(readFileSync("docs/backend/shop-training/index.ts.txt","utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
const uid="11111111-1111-4111-8111-111111111111";
const rid="22222222-2222-4222-8222-222222222222";
function setup(){
 let handler;const requests=[];
 const env={SUPABASE_SERVICE_ROLE_KEY:"mock-server-secret",SUPABASE_ANON_KEY:"mock-anon",SUPABASE_URL:"https://mock.invalid",TELEGRAM_BOT_TOKEN:"mock-bot"};
 const fetch=async (url,opts={})=>{
  const u=new URL(String(url));requests.push({url:u,opts});
  if(u.pathname==="/auth/v1/user")return Response.json({id:uid},{status:opts.headers.Authorization==="Bearer test-token"?200:401});
  if(u.pathname==="/rest/v1/production_orders")return Response.json([]);
  if(u.pathname.endsWith("/accept_shop_training_application"))return Response.json({number:5,duplicate:true});
  throw Error("Unexpected network request: "+u.pathname);
 };
 vm.runInNewContext(src,{Deno:{serve:fn=>handler=fn,env:{get:k=>env[k]}},fetch,Response,Request,URL,TextEncoder,Uint8Array,crypto:webcrypto,AbortSignal,console});
 const call=(body,token="test-token")=>handler(new Request("https://mock.invalid",{method:"POST",headers:{origin:"https://multum.vercel.app","content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},body:JSON.stringify(body)}));
 return {requests,call};
}
test("no token or invalid token never reaches the orders table",async()=>{const {requests,call}=setup();assert.equal((await call({action:"list"},"")).status,401);assert.equal((await call({action:"list"},"bad")).status,401);assert.equal(requests.filter(r=>r.url.pathname.includes("/rest/")).length,0);});
test("list uses verified account rather than client-supplied owner",async()=>{const {requests,call}=setup();assert.equal((await call({action:"list",user_id:"other"})).status,200);const r=requests.at(-1);assert.equal(r.url.searchParams.get("shop_user_id"),"eq."+uid);assert.ok(!r.url.searchParams.get("select").includes("contact"));});
test("custom minimum, unknown and duplicate courses rejected; server ignores spoofed price",async()=>{const {requests,call}=setup();const common={action:"submit",request_id:rid,customer_name:"Test",contact:"@test_only",consent:true,website:"",mode:"custom",total:1};for(const ids of [["creator"],["creator","design","bad"],["creator","creator","design"]])assert.equal((await call({...common,course_ids:ids})).status,400);const res=await call({...common,course_ids:["creator","design","video"]});assert.equal(res.status,200);const rpc=JSON.parse(requests.at(-1).opts.body);assert.equal(rpc.p_user,uid);assert.match(rpc.p_description,/30420 ₽/);assert.equal(rpc.p_id,rid);});
