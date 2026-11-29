import type { ReactNode } from "react";
import { contact, programs } from "../data/courses";
import { AddCourseButton, StartCustomProgram } from "./CourseCart";
import PortfolioContent from "./PortfolioContent";
import DirectionExplorer from "./DirectionExplorer";
import CourseAdvisor from "./CourseAdvisor";

export default function CoursesContent({ embedded = false, afterPortfolio }: { embedded?: boolean; afterPortfolio?: ReactNode }) {
 const Heading=embedded?"h2":"h1";
 return <>
 <section data-header-theme="light" className="editorial-shell school-programs" id="programs" aria-labelledby="courses-title">
  <header className="editorial-section-head"><div><p className="editorial-kicker">ОСНОВНЫЕ КУРСЫ</p><Heading id="courses-title">Программы <em>обучения.</em></Heading></div><p>Две готовые программы или набор курсов на выбор.</p></header>
  <div className="school-program-grid">
   {programs.map((program,i)=><article className="school-program signature-folder" data-tier={program.theme} data-light-surface key={program.name}>
    <div className="signature-folder-back" aria-hidden="true"><span>0{i+1} / MULTUM</span></div>
    <div className="school-program-art"><img src={program.theme==="basis"?"/images/%D0%9D%D0%BE%D1%83%D1%82%D0%B1%D1%83%D0%BA%20%D1%81%20%D0%BB%D0%B5%D0%BD%D0%B4%D0%B8%D0%BD%D0%B3%D0%BE%D0%BC%20MULTUM.AI.png":"/images/multum-portfolio-upload/multum-work-art-02.webp"} alt="" loading="lazy" decoding="async"/></div>
    <div className="signature-folder-front"><div className="school-program-top"><span>{program.label}</span><span>0{i+1}</span></div>
    <h3>{program.name}</h3><p>{program.description}</p>
    <div className="school-program-bottom"><strong>{program.price} ₽</strong><AddCourseButton courseId={program.theme} className="course-action editorial-primary" label="Выбрать"/></div></div>
   </article>)}
   <article className="school-program school-custom signature-folder" data-tier="custom" data-light-surface>
    <div className="signature-folder-back" aria-hidden="true"><span>03 / MULTUM</span></div>
    <div className="signature-custom-art"><div className="school-custom-mark" aria-hidden="true">−40<span>%</span></div></div>
    <div className="signature-folder-front"><div className="school-program-top"><span>Индивидуальная программа</span><span>03</span></div>
    <h3>Своя<br/>программа</h3><p>Выберите минимум 3 курса со скидкой 40%.</p>
    <div className="school-program-bottom"><StartCustomProgram /></div></div>
   </article>
  </div>
 </section>
 <section className="editorial-shell school-manifesto" id="manifesto" aria-labelledby="manifesto-title">
  <div className="school-manifesto-panel" data-header-theme="dark" data-signature-depth="art"><div className="school-manifesto-art"><img src="/images/Serenita%CC%88t%20im%20orangefarbenen%20Sonnenlicht.png" alt="" loading="lazy" decoding="async"/></div><div className="school-manifesto-copy"><p className="editorial-kicker">ФИЛОСОФИЯ MULTUM AI</p><h2 id="manifesto-title">Мыслить.<br/>Создавать.<br/><em>Опережать.</em></h2><p id="philosophy-heading">Технологии меняют мир. Мы учим <span>менять его вместе с ними.</span></p><a href="#programs" className="editorial-primary">Выбрать курс <span aria-hidden="true">↗</span></a></div></div>
 </section>
 <DirectionExplorer />
 <CourseAdvisor />
 <PortfolioContent />
 {afterPortfolio}
 <section data-header-theme="light" className="editorial-shell school-faq" id="faq" aria-labelledby="faq-title"><header className="editorial-section-head"><div><p className="editorial-kicker">FAQ</p><h2 id="faq-title">Перед <em>стартом.</em></h2></div></header><div className="school-faq-list">{[["Как выбрать программу?","BASIC — базовая программа. ULTRA — комплексная программа. Если хотите изучать отдельные направления, выберите нужные курсы или воспользуйтесь подбором выше."],["Как собрать свою программу?","Выберите минимум три курса. Для индивидуальной программы действует скидка 40% на выбранные курсы."],["Где посмотреть примеры работ?","В разделе Portfolio собраны визуальные концепции и работы MULTUM AI."],["Можно заказать проект вместо обучения?","Да. В разделе SERVICES доступны направления, стартовые цены и форма заявки. Итоговая стоимость и сроки согласуются после брифа."]].map(([q,answer])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
 <section className="editorial-shell school-consultation"><div><p className="editorial-kicker">MULTUM AI / EDUCATION</p><h2>Нужна помощь с выбором курса?</h2><p>Обсудим ваши цели и подходящий формат обучения.</p></div><a className="editorial-primary" href={contact}>Консультация <span aria-hidden="true">↗</span></a></section>
 </>;
}
