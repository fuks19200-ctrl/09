import {seo} from "../../data/seo";
import EditorialShell from "../../components/EditorialShell";
import CourseAdvisor from "../../components/CourseAdvisor";
import styles from "../../components/EditorialHome.module.css";
export const metadata=seo("Подбор обучения | MULTUM AI","Подберите курс нейросетей по цели, опыту, профессии, интересам, времени и добровольному бюджету.","/courses/advisor/");
export default function Advisor(){return <EditorialShell active="courses"><div style={{padding:"24px var(--ed-gutter) 0"}}><a className={styles.back} href="/courses/">← Все курсы</a></div><CourseAdvisor/></EditorialShell>;}
