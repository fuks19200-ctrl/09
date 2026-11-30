import {contact} from "../data/courses";
import styles from "./SiteFooter.module.css";
import FunnelConsent from "./FunnelConsent";
export default function SiteFooter(){return <footer role="contentinfo" className={styles.footer} aria-label="Контакты и разделы MULTUM">
 <div className={styles.grid}><div className={styles.identity}><a className={styles.brand} href="/">MULTUM AI</a><p>Мыслить | Создавать | Опережать</p></div>
 <nav className={styles.links} aria-label="Разделы сайта в подвале"><a href="/about/">О компании</a><a href="/courses/">Обучение</a><a href="/lab/">AI Lab</a><a href="/services/">AI-услуги</a><a href="/portfolio/works/">Работы</a><a href="/faq/">FAQ</a></nav>
 <div className={styles.contact}><a href={contact} target="_blank" rel="noopener noreferrer">Связаться в Telegram ↗</a><a href="/account/">Личный кабинет</a><FunnelConsent/></div></div>
 </footer>;}
