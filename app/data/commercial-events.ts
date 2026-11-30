// Client event contract, v1 of the new schema. No new production transport.
import {courses,programs,creativeBundle} from "./courses";
export const METRICS_CONSENT_KEY="multum_metrics_consent_v1";
export const SESSION_KEY="multum_commercial_session_v1";
export const EVENT_CHANNEL="multum:commercial-event";
const names=["page_view","view_item_list","view_item","select_item","advisor_started","advisor_completed","demo_started","demo_completed","add_to_cart","application_started","application_response_confirmed"] as const;
export type CommercialName=typeof names[number];
type Area="home"|"courses"|"services"|"portfolio"|"about"|"lab"|"account"|"other";
type Properties={area?:Area;kind?:"training"|"service"|"self_review";mode?:"regular"|"custom";outcome?:"match"|"no_match";criteria_count?:number};
type Input={productId?:string;properties?:Properties;onceKey?:string};
const ids=new Set([...courses,...programs,creativeBundle].map(x=>x.theme));
ids.add("custom");
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const seen=new Set<string>();
let session="";
export function clearCommercialSession(){session="";seen.clear();try{sessionStorage.removeItem(SESSION_KEY);}catch{}}
function sessionId(){if(session)return session;let saved="";try{saved=sessionStorage.getItem(SESSION_KEY)||"";}catch{}session=uuid.test(saved)?saved:crypto.randomUUID();try{sessionStorage.setItem(SESSION_KEY,session);}catch{}return session;}
export function commercialEvent(name:CommercialName,input:Input={}){
 try{
  if(typeof window==="undefined"||localStorage.getItem(METRICS_CONSENT_KEY)!=="yes"||!names.includes(name))return;
  const product=typeof input.productId==="string"&&ids.has(input.productId)?input.productId:null;
  const key=input.onceKey?name+":"+input.onceKey:null;
  if(key&&seen.has(key))return;
  const raw=input.properties||{},properties:Properties={};
  if(["home","courses","services","portfolio","about","lab","account","other"].includes(raw.area||""))properties.area=raw.area;
  if(["training","service","self_review"].includes(raw.kind||""))properties.kind=raw.kind;
  if(raw.mode==="regular"||raw.mode==="custom")properties.mode=raw.mode;
  if(raw.outcome==="match"||raw.outcome==="no_match")properties.outcome=raw.outcome;
  if(name==="demo_completed"&&raw.kind==="self_review"&&Number.isInteger(raw.criteria_count)&&Number(raw.criteria_count)>=0&&Number(raw.criteria_count)<=3)properties.criteria_count=raw.criteria_count;
  const event={event_id:crypto.randomUUID(),schema_version:1,event_name:name,occurred_at:new Date().toISOString(),source:"website",session_id:sessionId(),product_id:product,campaign_id:null,experiment_id:null,variant_id:null,properties};
  if(key)seen.add(key);
  // Ephemeral event for the isolated client pilot and automated verification.
  // No persistence of event payloads and no new HTTP requests.
  window.dispatchEvent(new CustomEvent(EVENT_CHANNEL,{detail:event}));
 }catch{/* Analytics must never block website actions. */}
}
export function recordCommercialPage(){
 const path=location.pathname;const parts=path.split("/").filter(Boolean);
 const area:Area=parts.length===0?"home":(["courses","services","portfolio","about","lab","account"].includes(parts[0])?parts[0] as Area:"other");
 commercialEvent("page_view",{properties:{area},onceKey:"page"});
 if(area==="courses"&&parts.length===1)commercialEvent("view_item_list",{properties:{area},onceKey:"list"});
 if(area==="courses"&&["course","programs"].includes(parts[1])&&ids.has(parts[2]))commercialEvent("view_item",{productId:parts[2],properties:{area},onceKey:"item"});
}
