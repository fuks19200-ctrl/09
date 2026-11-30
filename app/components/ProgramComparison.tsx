import {programs,customProgramMin,customProgramDiscount} from "../data/courses";
import styles from "./EditorialHome.module.css";
import layout from "./ProgramComparison.module.css";

const cards=[
 ...programs.map(p=>({id:p.theme,name:p.name,label:p.label,description:p.description,fit:p.theme==="basis"?"Если хотите освоить основы и применять ИИ в повседневных задачах.":"Если хотите работать в нескольких направлениях и создавать проекты.",price:p.price+" ₽",action:"Подробнее",href:"/courses/programs/"+p.theme+"/"})),
 {id:"custom",name:"Своя программа",label:"Индивидуальная программа",description:"Выберите минимум "+customProgramMin+" курса со скидкой "+customProgramDiscount+"%.",fit:"Если уже знаете, какие направления хотите изучать.",price:"Зависит от выбранных курсов",action:"Собрать программу",href:"/courses/programs/custom/"},
];
export default function ProgramComparison(){
 return <section className={styles.section+" "+layout.comparison} aria-label="Сравнение программ обучения">
  <div className={styles.programList}>
  {cards.map(p=><article className={styles.program+" "+layout.card} key={p.id} data-program={p.id}>
    <div className={layout.identity}><span className={layout.label}>{p.label}</span><h2>{p.name}</h2><svg className={layout.arc} viewBox="0 0 100 45" fill="none" aria-hidden="true" focusable="false"><path d="M5 42 A45 45 0 0 1 95 42" stroke="currentColor" strokeWidth="1.5"/><circle cx="50" cy="0" r="3.5" fill="currentColor" transform="translate(0 4)"/></svg></div>
    <dl className={layout.facts}><div><dt>Что изучаем</dt><dd>{p.description}</dd></div><div><dt>Кому подходит</dt><dd>{p.fit}</dd></div><div><dt>Стоимость</dt><dd className={p.id==="custom"?layout.variablePrice:styles.price}>{p.price}</dd></div></dl>
    <a className={styles.primary+" "+layout.action} href={p.href} aria-label={p.action+": "+p.name}>{p.action}</a>
  </article>)}
  </div>
  <p className={layout.note}>Заявка не требует онлайн-оплаты. Состав, формат и дату начала можно уточнить у менеджера до принятия решения.</p>
 </section>;
}
