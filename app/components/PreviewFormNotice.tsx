"use client";
import {useEffect,useState} from "react";
import styles from "./EditorialAccount.module.css";
import {contact} from "../data/courses";
export default function PreviewFormNotice(){const [preview,setPreview]=useState(false);useEffect(()=>{setPreview(/(?:^|\.)[a-z0-9-]+-09\.fuks19200\.workers\.dev$/i.test(location.hostname));},[]);if(!preview)return null;return <aside className={styles.previewNotice} aria-label="Ограничения тестовой версии"><strong>Тестовая версия сайта</strong><p>Не вводите реальные контактные данные: отправка заявок с этого адреса не разрешена сервером. Для настоящего обращения <a href={contact} target="_blank" rel="noopener noreferrer">напишите менеджеру MULTUM</a>.</p></aside>;}
