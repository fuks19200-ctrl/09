import {seo} from "../../../data/seo";
import {notFound} from "next/navigation";
import EditorialShell from "../../../components/EditorialShell";
import {courses,directions,contact} from "../../../data/courses";
import {AddCourseButton,CoursePrice} from "../../../components/CourseCart";
import styles from "../../../components/EditorialHome.module.css";
type Props={params:Promise<{course:string}>};export const dynamicParams=false;
export function generateStaticParams(){return courses.map(c=>({course:c.theme}));}
export async function generateMetadata({params}:Props){const {course}=await params;const c=courses.find(c=>c.theme===course);return seo((c?.name||"Курс")+" | MULTUM AI",c?.description||"Обучение в школе MULTUM AI.","/courses/course/"+course+"/");}
export default async function Course({params}:Props){const {course}=await params;const c=courses.find(x=>x.theme===course);if(!c)notFound();const d=directions.find(d=>d.modules.includes(c.name));return <EditorialShell active="courses">
<section className={styles.pageIntro}><a className={styles.back} href={d?"/courses/"+d.slug+"/":"/courses/"}>← {d?.name||"Все курсы"}</a><span className={styles.eyebrow}>Курс {c.code}</span><h1 className={styles.pageTitle}>{c.name}</h1><p className={styles.intro}>{c.description}</p><div className={styles.purchase}><strong className={styles.price}><CoursePrice courseId={c.theme}/> ₽</strong><AddCourseButton courseId={c.theme} className={styles.primary} label="Добавить в корзину"/></div></section>
{d&&<section className={styles.section+" "+styles.detail}><h2 className={styles.title}>Направление обучения</h2><p>{d.description}</p><a className={styles.textLink} href={"/courses/"+d.slug+"/"}>Все курсы направления ↗</a></section>}
<section className={styles.section+" "+styles.contact}><h2 className={styles.title}>Уточнить программу</h2><div className={styles.copy}><p>Обсудим ваши цели и подходящий формат обучения.</p><a className={styles.primary} href={contact}>Консультация</a></div></section></EditorialShell>;}
