import styles from "./IntelligenceArc.module.css";
type Variant="basis"|"ultra"|"custom";
const positions:Record<Variant,{x:number;y:number}>={basis:{x:16,y:19},ultra:{x:84,y:19},custom:{x:50,y:5}};
/** Brand signature; positions distinguish programs, not progress or outcome measurements. */
export default function IntelligenceArc({variant}:{variant:Variant}){
 const p=positions[variant];
 return <svg className={styles.arc} data-brand-signature="intelligence-arc" data-variant={variant} viewBox="0 0 100 55" fill="none" aria-hidden="true" focusable="false">
  <path d="M5 50 A45 45 0 0 1 95 50" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke"/>
  <circle cx={p.x} cy={p.y} r="4" className={styles.node}/>
 </svg>;
}
