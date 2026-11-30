import {directions} from "../data/courses";
import styles from "./EditorialHome.module.css";
export default function EditorialDirections({exclude,heading="Направления обучения"}:{exclude?:string;heading?:string}={}){
 return <section className={styles.section} id="directions" data-rhythm="exploration" aria-labelledby="direction-list-title"><h2 className={styles.title} id="direction-list-title">{heading}</h2><div className={styles.directionList}>{directions.filter(d=>d.slug!==exclude).map(d=><a className={styles.direction} key={d.slug} href={"/courses/"+d.slug+"/"}><span className={styles.index}>{d.code}</span><h3>{d.name}</h3><p>{d.description}</p><span className={styles.arrow} aria-hidden="true">↗</span></a>)}</div></section>;
}