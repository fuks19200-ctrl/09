import SiteNav from "../components/SiteNav";
import { contact,customProgramMin,customProgramDiscount } from "../data/courses";
const questions=[
["Можно ли начать с нуля?","Да. BASIC рассчитан на знакомство с нейросетями."],
["Нужен ли мощный компьютер?","Для браузерных инструментов обычно достаточно компьютера с интернетом. Локальные модели, видео и 3D могут требовать более мощного оборудования."],
["Нужно ли покупать подписки?","Зависит от выбранного курса и инструментов. Уточните дополнительные расходы до оплаты."],
["Как выбрать программу?","BASIC — базовая программа, ULTRA — комплексная. Также можно выбрать отдельные направления."],
["Как собрать свою программу?",`Выберите минимум ${customProgramMin} курса. На выбранные курсы действует скидка ${customProgramDiscount}%.`],
["Где посмотреть примеры работ?","В разделе Portfolio собраны визуальные концепции MULTUM AI."],
["Можно заказать проект вместо обучения?","Да, в разделе Services представлены направления услуг и стартовые цены."]]
export default function FAQ(){return <main className="site-background utility-page"><SiteNav active="faq"/><section className="utility-content"><p className="portfolio-gallery-kicker">MULTUM / FAQ</p><h1>Частые вопросы</h1>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<a className="utility-action" href={contact}>Задать вопрос</a></section></main>}
