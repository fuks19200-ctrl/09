"use client";
import {useRef,useState,type FormEvent} from "react";
import styles from "./EditorialAccount.module.css";
import RequestReceiptDownload from "./RequestReceiptDownload";
import PreviewFormNotice from "./PreviewFormNotice";
import {backendAllowed,useBackendAllowed} from "../data/backend-policy";
import {readOrderAttribution} from "./FunnelConsent";
import {commercialEvent} from "../data/commercial-events";
import {contact} from "../data/courses";
export type TrainingApplicationSnapshot={mode:"regular"|"custom";items:{id:string;name:string;price:number}[];total:number};
const money=(v:number)=>new Intl.NumberFormat("ru-RU").format(v)+" ₽";
export default function TrainingApplication({snapshot,onBack}:{snapshot:TrainingApplicationSnapshot;onBack:()=>void}){
 const [state,setState]=useState<"idle"|"sending"|"error"|"success">("idle");
 const [message,setMessage]=useState("");
 const payload=useRef<Record<string,unknown>|null>(null);
 const busy=useRef(false);
 const allowed=useBackendAllowed();
 const submitted=state==="sending"||state==="error"||state==="success";
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!backendAllowed()||busy.current||state==="success")return;
  if(!payload.current){
   const d=new FormData(e.currentTarget);
   const lines=snapshot.items.map(x=>x.name+" ["+x.id+"] — "+money(x.price));
   const comment=String(d.get("comment")||"").trim();
   payload.current={request_id:crypto.randomUUID(),customer_name:String(d.get("customer_name")||"").trim(),contact:String(d.get("contact")||"").trim(),service:snapshot.mode==="custom"?"Обучение MULTUM — индивидуальная программа":"Обучение MULTUM — запись на курсы",description:["Заявка на обучение, без онлайн-оплаты.",...lines,"Предварительная сумма по корзине: "+money(snapshot.total)+". Стоимость и условия подтвердить вручную.",comment?"Комментарий: "+comment:""].filter(Boolean).join("\n"),budget:"",deadline:"",consent:d.get("consent")==="on",website:String(d.get("website")||"")};
  }
  busy.current=true;setState("sending");setMessage("");
  try{
   const response=await fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/submit-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload.current,attribution:readOrderAttribution()}),signal:AbortSignal.timeout(30000)});
   const result=await response.json();
   if(!response.ok||!result.ok||!result.number)throw Error(typeof result.error==="string"?result.error:"Не удалось подтвердить заявку.");
   setMessage(String(result.number));setState("success");commercialEvent("application_response_confirmed",{properties:{kind:"training",mode:snapshot.mode},onceKey:String(payload.current?.request_id)});
  }catch(error){setMessage(error instanceof Error&&error.name!=="TimeoutError"&&error.name!=="TypeError"?error.message:"Не удалось подтвердить отправку. Повторите с тем же номером запроса.");setState("error");}
  finally{busy.current=false;}
 }
 if(state==="success")return <section className={styles.trainingApplication} aria-label="Заявка на обучение"><div className={styles.requestReceipt}><span className={styles.receiptLabel}>Заявка зарегистрирована</span><h3>Заявка принята</h3><p role="status">Номер заявки: {message}. Менеджер свяжется с вами и уточнит условия обучения.</p><RequestReceiptDownload number={message} kind="training"/></div><p>Оплата не проводилась, доступ к курсам пока не предоставлен.</p><button type="button" className={styles["account-secondary"]} onClick={onBack}>Вернуться в корзину</button><a className={styles["account-link"]} href={contact} target="_blank" rel="noopener noreferrer">Связаться с менеджером</a></section>;
 return <section className={styles.trainingApplication} aria-label="Заявка на обучение"><ol className={styles.checkoutSteps} aria-label="Этапы оформления"><li><b>01</b> Выбор ✓</li><li aria-current="step"><b>02</b> Заявка</li><li><b>03</b> Согласование</li></ol><h3 data-attention="V1">Записаться на обучение</h3><p className="multum-context-help">Без онлайн-оплаты. Менеджер подтвердит программу, стоимость и дату начала.</p>
 <h4 className={styles.formGroupTitle}>Состав программы</h4><ul aria-label="Состав вашей программы">{snapshot.items.map(x=><li key={x.id}><span>{x.name}</span><strong>{money(x.price)}</strong></li>)}</ul>
 <div className={styles["course-cart-total"]}><span>Предварительно</span><strong>{money(snapshot.total)}</strong></div>
 <PreviewFormNotice/><form method="post" className={styles["account-form"]} onSubmit={submit} aria-busy={state==="sending"}>
 <fieldset disabled={!allowed||submitted} className={styles.trainingFields}><legend className={styles.formGroupTitle}>Контактные данные</legend>
 <label className={styles["account-field"]}><span>Ваше имя (обязательно)</span><input name="customer_name" required minLength={2} maxLength={100} autoComplete="name"/></label>
 <label className={styles["account-field"]}><span>Телефон или Telegram (обязательно)</span><input name="contact" required minLength={5} maxLength={150} placeholder="+7… или @username"/></label>
 <label className={styles["account-field"]}><span>Комментарий (необязательно)</span><textarea name="comment" maxLength={350} rows={3} placeholder="Удобное время или вопрос по обучению"/></label>
 <div className={styles["course-cart-sr"]} aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
 <label className={styles.trainingConsent}><input type="checkbox" name="consent" required/><span>Согласен на обработку имени, контакта и состава программы для рассмотрения заявки и связи со мной, включая сохранение в Supabase и передачу менеджеру через Telegram.</span></label>
 </fieldset>
 {state==="error"&&<p role="alert">{message} Повторная попытка использует тот же идентификатор заявки.</p>}
 <button data-attention="V2" className={styles["account-primary"]} type="submit" disabled={!allowed||state==="sending"}>{state==="sending"?"Отправляем…":state==="error"?"Повторить отправку":"Отправить заявку на обучение"}</button>
 {state==="idle"&&<button className={styles["account-secondary"]} type="button" onClick={onBack}>Назад к корзине</button>}
 </form>
 </section>;
}
