import EditorialShell from "../../components/EditorialShell";
import CourseAdvisor from "../../components/CourseAdvisor";
import styles from "../../components/EditorialHome.module.css";
export const metadata={title:"Подбор обучения | MULTUM AI"};
export default function Advisor(){return <EditorialShell active="courses"><div style={{padding:"24px var(--ed-gutter) 0"}}><a className={styles.back} href="/courses/">← Все курсы</a></div><CourseAdvisor/></EditorialShell>;}
