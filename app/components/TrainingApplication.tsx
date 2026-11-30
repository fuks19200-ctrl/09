"use client";
import {useRef,useState,type FormEvent} from "react";
import styles from "./EditorialAccount.module.css";
import {contact} from "../data/courses";
import {createAccountClient} from "../data/account-client";
export type TrainingApplicationSnapshot={mode:"regular"|"custom";items:{id:string;name:string;price:number}[];total:number};
const money=(v:number)=>new Intl.NumberFormat("ru-RU").format(v)+" ₽";
export default function TrainingApplication({snapshot,onBack}:{snapshot:TrainingApplicationSnapshot;onBack:()=>void}){
 const [state,setState]=useState<"idle"|"sending"|"error"|"success">("idle");
 const [message,setMessage]=useState("");
 const payload=useRef<Record<string,unknown>|null>(null);
 const busy=useRef(false);
 const owner=useRef<string|null|undefined>(undefined);
 const submitted=state==="sending"||state==="error"||state==="success";
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy.current||state==="success")return;
  if(!payload.current){
   const d=new FormData(e.currentTarget);
   const lines=snapshot.items.map(x=>x.name+" ["+x.id+"] — "+money(x.price));
   const comment=String(d.get("comment")||"").trim();
   payload.current={request_id:crypto.randomUUID(),customer_name:String(d.get("customer_name")||"").trim(),contact:String(d.get("contact")||"").trim(),service:snapshot.mode==="custom"?"Обучение MULTUM — индивидуальная программа":"Обучение MULTUM — запись на курсы",description:["Заявка на обучение, без онлайн-оплаты.",...lines,"Предварительная сумма по корзине: "+money(snapshot.total)+". Стоимость и условия подтвердить вручную.",comment?"Комментарий: "+comment:""].filter(Boolean).join("\n"),budget:"",deadline:"",consent:d.get("consent")==="on",website:String(d.get("website")||""),mode:snapshot.mode,course_ids:snapshot.items.map(x=>x.id),comment};
  }
  busy.current=true;setState("sending");setMessage("");
  try{
   const auth=createAccountClient();const session=auth?(await auth.auth.getSession()).data.session:null;
   if(owner.current===undefined)owner.current=session?.user.id||null;
   if(owner.current!==null&&session?.user.id!==owner.current)throw Error("Войдите в исходный аккаунт, чтобы повторить отправку.");
   const linked=owner.current!==null;
   const headers:Record<string,string>={"Content-Type":"application/json"};if(linked&&session)headers.Authorization="Bearer "+session.access_token;
   const response=await fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/"+(linked?"shop-training":"submit-order"),{method:"POST",headers,body:JSON.stringify(linked?{...payload.current,action:"submit"}:payload.current),signal:AbortSignal.timeout(30000)});
   const result=await response.json();
   if(!response.ok||!result.ok||!result.number)throw Error(typeof result.error==="string"?result.error:"Не удалось подтвердить заявку.");
   setMessage(String(result.number));setState("success");
  }catch(error){setMessage(error instanceof Error&&error.name!=="TimeoutError"&&error.name!=="TypeError"?error.message:"Не удалось подтвердить отправку. Повторите с тем же номером запроса.");setState("error");}
  finally{busy.current=false;}
 }
 if(state==="success")return <section className={styles.trainingApplication} aria-label="Заявка на обучение"><h3>Заявка принята</h3><p role="status">Номер заявки: {message}. Менеджер свяжется с вами и уточнит условия обучения.</p><p>Оплата не проводилась, доступ к курсам пока не предоставлен.</p>{owner.current!==null?<a className={styles["account-link"]} href="/account/?tab=applications">Мои заявки</a>:<p>Заявка отправлена без входа в аккаунт. Сохраните её номер.</p>}<button type="button" className={styles["account-secondary"]} onClick={onBack}>Вернуться в корзину</button><a className={styles["account-link"]} href={contact} target="_blank" rel="noopener noreferrer">Связаться с менеджером</a></section>;
 return <section className={styles.trainingApplication} aria-label="Заявка на обучение"><h3>Записаться на обучение</h3><p>Без онлайн-оплаты. Менеджер подтвердит программу, стоимость и дату начала.</p>
 <ul>{snapshot.items.map(x=><li key={x.id}><span>{x.name}</span><strong>{money(x.price)}</strong></li>)}</ul>
 <div className={styles["course-cart-total"]}><span>Предварительно</span><strong>{money(snapshot.total)}</strong></div>
 <form className={styles["account-form"]} onSubmit={submit}>
 <fieldset disabled={submitted} className={styles.trainingFields}>
 <label className={styles["account-field"]}><span>Ваше имя</span><input name="customer_name" required minLength={2} maxLength={100} autoComplete="name"/></label>
 <label className={styles["account-field"]}><span>Телефон или Telegram</span><input name="contact" required minLength={5} maxLength={150} placeholder="+7… или @username"/></label>
 <label className={styles["account-field"]}><span>Комментарий (необязательно)</span><textarea name="comment" maxLength={350} rows={3} placeholder="Удобное время или вопрос по обучению"/></label>
 <div className={styles["course-cart-sr"]} aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>
 <label className={styles.trainingConsent}><input type="checkbox" name="consent" required/><span>Согласен на обработку имени, контакта и состава программы для рассмотрения заявки и связи со мной, включая сохранение в Supabase и передачу менеджеру через Telegram.</span></label>
 </fieldset>
 {state==="error"&&<p role="alert">{message} Повторная попытка использует тот же идентификатор заявки.</p>}
 <button className={styles["account-primary"]} type="submit" disabled={state==="sending"}>{state==="sending"?"Отправляем…":state==="error"?"Повторить отправку":"Отправить заявку на обучение"}</button>
 {state==="idle"&&<button className={styles["account-secondary"]} type="button" onClick={onBack}>Назад к корзине</button>}
 </form>
 </section>;
}
