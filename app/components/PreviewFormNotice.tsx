"use client";
import {useEffect,useState} from "react";
import styles from "./EditorialAccount.module.css";
import {contact} from "../data/courses";
import {backendAllowed} from "../data/backend-policy";
export default function PreviewFormNotice(){const [restricted,setRestricted]=useState(false);useEffect(()=>setRestricted(!backendAllowed()),[]);if(!restricted)return null;return <aside className={styles.previewNotice} aria-label="Ограничения тестовой версии"><strong>Тестовая версия сайта</strong><p>Отправка заявок и авторизация отключены. Используйте только вымышленные данные в демонстрационной анкете. Для настоящего обращения <a href={contact} target="_blank" rel="noopener noreferrer">напишите менеджеру MULTUM</a>.</p></aside>;}
