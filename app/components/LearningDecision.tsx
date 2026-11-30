"use client";
import {useCart} from "./CourseCart";
import {customProgramMin,customProgramDiscount,contact} from "../data/courses";
import styles from "./LearningDecision.module.css";

export function CoursePurchaseTerms({courseId}:{courseId:string}){
 const {mode}=useCart();
 const isCustom=mode==="custom"&&courseId!=="basis"&&courseId!=="ultra";
 return <p className={styles.terms}>{isCustom?"Цена со скидкой "+customProgramDiscount+"% при выборе минимум "+customProgramMin+" курсов. До выполнения условия сумма предварительная. ":""}Добавление в корзину не означает оплату. Стоимость, состав и дату начала подтвердит менеджер.</p>;
}
export default function LearningDecision(){
 return <section className={styles.section} data-rhythm="decision" aria-labelledby="learning-next-title">
  <h2 id="learning-next-title">Как записаться на обучение</h2>
  <ol className={styles.steps}>
   <li><strong>01</strong><div><h3>Выберите</h3><p>Добавьте программу или нужный курс в корзину.</p></div></li>
   <li><strong>02</strong><div><h3>Оформите заявку</h3><p>Проверьте состав и предварительную сумму. Оставьте имя и удобный контакт.</p></div></li>
   <li><strong>03</strong><div><h3>Уточните условия</h3><p>Менеджер подтвердит стоимость, программу и дату начала. Онлайн-оплата не подключена.</p></div></li>
  </ol>
  <a className={styles.help} href={contact} target="_blank" rel="noopener noreferrer">Есть вопросы о формате или программе? Написать менеджеру ↗</a>
 </section>;
}
