"use client";
import {useEffect,useState} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import styles from "./EditorialAccount.module.css";
type Row={queue_number:number;created_at:string;updated_at:string;service:string;description:string;status:string;agreed_price:number|null;agreed_deadline:string|null};
const statuses:Record<string,string>={new:"Получена",contacted:"Менеджер связался",approved:"Согласована",production:"В работе",revision:"Уточнение",completed:"Завершена",cancelled:"Отменена"};
export default function ApplicationHistory({client,userId}:{client:SupabaseClient|null;userId:string}){
 const [rows,setRows]=useState<Row[]>([]),[state,setState]=useState<"loading"|"ready"|"error">("loading"),[refresh,setRefresh]=useState(0);
 useEffect(()=>{let active=true;const ctrl=new AbortController();setRows([]);setState("loading");
 async function load(){try{if(!client)throw Error("client");const {data:{session}}=await client.auth.getSession();if(!session||session.user.id!==userId)throw Error("session");
 const r=await fetch("https://ohroslgdnpxtupwyqfed.supabase.co/functions/v1/shop-training",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},body:JSON.stringify({action:"list"}),signal:ctrl.signal});const j=await r.json();if(!r.ok||!j.ok||!Array.isArray(j.orders))throw Error("list");if(active){setRows(j.orders);setState("ready");}}catch{if(active)setState("error");}}
 void load();return()=>{active=false;ctrl.abort();};},[client,userId,refresh]);
 return <section className={styles.applicationHistory}><div className={styles.historyHeading}><h3>Мои заявки</h3><button className={styles["account-secondary"]} type="button" disabled={state==="loading"} onClick={()=>setRefresh(v=>v+1)}>Обновить</button></div>
 <p>Здесь отображаются заявки, оформленные после входа в ваш аккаунт. Заявки не являются подтверждением оплаты или доступа к курсам.</p>
 {state==="loading"?<p role="status">Загрузка заявок…</p>:state==="error"?<p role="alert">Не удалось загрузить заявки. Попробуйте обновить список.</p>:rows.length===0?<p>У вас пока нет заявок.</p>:rows.map(row=><article key={row.queue_number} className={styles.historyItem}><div className={styles.historyHeading}><strong>Заявка №{row.queue_number}</strong><span className={styles.historyStatus}>{statuses[row.status]||"Статус уточняется"}</span></div><p>{row.service}</p><p className={styles["account-muted"]}>{new Date(row.created_at).toLocaleDateString("ru-RU")}</p><details><summary>Состав и условия</summary><p className={styles.historyDescription}>{row.description}</p>{row.agreed_price!==null&&<p>Согласованная стоимость: {new Intl.NumberFormat("ru-RU").format(row.agreed_price)} ₽</p>}{row.agreed_deadline&&<p>Согласованная дата: {row.agreed_deadline}</p>}</details></article>)}
 <a className={styles["account-link"]} href="/courses/">Выбрать обучение</a></section>;
}
