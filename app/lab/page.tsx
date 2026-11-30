import EditorialShell from "../components/EditorialShell";
import DiscoveryLab from "../components/DiscoveryLab";
import styles from "../components/EditorialHome.module.css";
import {seo} from "../data/seo";
export const metadata=seo("MULTUM AI Lab — карта направлений и конструктор промптов","Интерактивный выбор курсов, учебные инструменты и базовые понятия искусственного интеллекта.","/lab/");
export default function Lab(){return <EditorialShell active="courses"><section className={styles.pageIntro}><span className={styles.eyebrow}>MULTUM AI LAB</span><h1 className={styles.pageTitle}>Исследуйте. Создавайте.</h1><p className={styles.intro}>Бесплатные учебные инструменты для знакомства с возможностями искусственного интеллекта.</p></section><DiscoveryLab/></EditorialShell>}
