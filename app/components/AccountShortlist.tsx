"use client";
import {useEffect,useState} from "react";
import {courses} from "../data/courses";
import {readShortlist,writeShortlist,shortlistKey} from "../data/shortlist";
import styles from "./EditorialAccount.module.css";
export default function AccountShortlist(){const [ids,setIds]=useState<string[]>([]),[ready,setReady]=useState(false),[error,setError]=useState(false);
useEffect(()=>{setIds(readShortlist());setReady(true);const sync=(e:StorageEvent)=>{if(e.key===shortlistKey||e.key===null)setIds(readShortlist());};window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);},[]);
return <section className={styles["account-section"]} aria-labelledby="saved-courses-title"><h3 id="saved-courses-title">Сохранённые курсы</h3><p className={styles["account-muted"]}>Список из AI Lab хранится только в этом браузере. Он не является покупкой и не привязан к аккаунту.</p>{!ready?<p>Загрузка…</p>:!ids.length?<p>Пока нет сохранённых курсов.</p>:courses.filter(c=>ids.includes(c.theme)).map(c=><div className={styles["account-line"]} key={c.theme}><div><a href={"/courses/course/"+c.theme+"/"}><strong>{c.name}</strong></a><p>{c.price}</p></div><button className={styles["account-secondary"]} type="button" aria-label={"Удалить сохранённый курс: "+c.name} onClick={()=>{const next=readShortlist().filter(id=>id!==c.theme);if(writeShortlist(next)){setIds(next);setError(false);}else setError(true);}}>Удалить</button></div>)}{error&&<p role="alert">Не удалось обновить список.</p>}<a className={styles["account-link"]} href="/lab/">Открыть AI Lab</a></section>}
