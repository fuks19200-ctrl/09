import ResponsiveImage from "../../components/ResponsiveImage";
import {seo} from "../../data/seo";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import EditorialShell from "../../components/EditorialShell";
import EditorialDirections from "../../components/EditorialDirections";
import {AddCourseButton,CoursePrice,RegularModeOnly} from "../../components/CourseCart";
import {courses,directions,contact,creativeBundle} from "../../data/courses";
import styles from "../../components/EditorialHome.module.css";
type Props={params:Promise<{direction:string}>};export const dynamicParams=false;
export function generateStaticParams(){return directions.map(({slug})=>({direction:slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {direction:slug}=await params;const d=directions.find(item=>item.slug===slug);return d?seo(d.name+" | MULTUM AI",d.description,"/courses/"+slug+"/"):{};}
const visuals:Record<string,string>={creative:"/images/multum-portfolio-upload/multum-work-fashion-01.webp",development:"/images/"+encodeURIComponent("Ноутбук с лендингом MULTUM.AI.png"),"3d":"/images/3d-dog.gif"};
export default async function DirectionPage({params}:Props){const {direction:slug}=await params;const d=directions.find(item=>item.slug===slug);if(!d)notFound();const isCreative=d.slug==="creative";const modules=courses.filter(c=>d.modules.includes(c.name));return <EditorialShell active="courses">
<section className={styles.pageIntro}><a className={styles.back} href="/courses/">← Все направления</a><span className={styles.eyebrow}>Направление {d.code}</span><h1 className={styles.pageTitle}>{d.name}</h1><p className={styles.intro}>{d.description}</p></section>
{isCreative&&<RegularModeOnly><section className={styles.section+" "+styles.subtle}><span className={styles.eyebrow}>Полный курс</span><h2 className={styles.title}>{creativeBundle.name}</h2><div className={styles.purchase}><strong className={styles.price}>{creativeBundle.price}</strong><del>50 700 ₽</del><span>Экономия 11 800 ₽</span><AddCourseButton courseId={creativeBundle.theme} className={styles.primary} label="Выбрать полный курс"/></div></section></RegularModeOnly>}
<section className={styles.section} id="modules"><h2 className={styles.title}>{isCreative?"В курс входит":"Курсы направления"}</h2><div className={styles.directionList}>{modules.map(c=><article className={styles.courseRow} key={c.theme}><div><h3>{c.name}</h3><p>{c.description}</p></div><div className={styles.courseAction}><strong><CoursePrice courseId={c.theme}/> ₽</strong><a className={styles.secondary} href={"/courses/course/"+c.theme+"/"}>Подробнее</a></div></article>)}</div></section>
{visuals[slug]&&slug!=="3d"&&<section className={styles.section+" "+styles.split}><figure className={styles.photo}><ResponsiveImage sizes="(max-width: 767px) 90vw, 42vw" src={visuals[slug]} alt="" loading="lazy" decoding="async"/></figure><div className={styles.copy}><h2 className={styles.title}>{d.name}</h2><p>{d.description}</p></div></section>}
<EditorialDirections exclude={slug} heading="Другие направления"/>
<section className={styles.section+" "+styles.contact}><h2 className={styles.title}>Нужна помощь с выбором?</h2><div className={styles.copy}><p>Ответим на вопросы о курсах и стоимости.</p><a className={styles.primary} href={contact}>Консультация</a></div></section></EditorialShell>;}
