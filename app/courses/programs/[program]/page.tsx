import {seo} from "../../../data/seo";
import {notFound} from "next/navigation";
import EditorialShell from "../../../components/EditorialShell";
import EditorialDirections from "../../../components/EditorialDirections";
import {programs} from "../../../data/courses";
import {AddCourseButton} from "../../../components/CourseCart";
import CustomProgramDetail from "../../../components/CustomProgramDetail";
import styles from "../../../components/EditorialHome.module.css";
import LearningDecision,{CoursePurchaseTerms} from "../../../components/LearningDecision";
type Props={params:Promise<{program:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return [...programs.map(p=>({program:p.theme})),{program:"custom"}];}
export async function generateMetadata({params}:Props){const {program}=await params;const p=programs.find(p=>p.theme===program);return seo((p?.name||"Своя программа")+" | MULTUM AI",p?.description||"Выберите курсы и соберите индивидуальную программу обучения.","/courses/programs/"+program+"/");}
export default async function Program({params}:Props){const {program}=await params;const p=programs.find(x=>x.theme===program);if(!p&&program!=="custom")notFound();return <EditorialShell active="courses">
<section className={styles.pageIntro}><a className={styles.back} href="/courses/">← Все программы</a><span className={styles.eyebrow}>{p?.label||"Индивидуальная программа"}</span><h1 className={styles.pageTitle}>{p?.name||"Своя программа"}</h1>{p&&<><p className={styles.intro}>{p.description}</p><div className={styles.purchase}><strong className={styles.price}>{p.price} ₽</strong><AddCourseButton courseId={p.theme} className={styles.primary} label="Добавить в корзину" primaryAction selectedLabel="Перейти в корзину ✓"/></div><CoursePurchaseTerms courseId={p.theme}/></>}</section>
{p?<><section className={styles.section+" "+styles.detail}><p>Посмотрите отдельные направления школы. Точный состав программы и формат обучения можно уточнить на консультации.</p></section><EditorialDirections/></>:<section className={styles.section}><CustomProgramDetail/></section>}
<LearningDecision/></EditorialShell>;}
