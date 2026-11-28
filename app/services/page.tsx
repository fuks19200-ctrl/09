import type { Metadata } from "next";
import SiteNav from "../components/SiteNav";
import ServicesCatalog from "../components/ServicesCatalog";
export const metadata:Metadata={title:"Услуги и цены | MULTUM AI",description:"AI-визуалы, дизайн, видео, сайты, агенты и автоматизация. Стартовые цены на услуги MULTUM AI."};
export default function ServicesPage(){return <main className="site-background services-page"><SiteNav active="services"/><ServicesCatalog/></main>}