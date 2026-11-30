import type {Metadata} from "next";
import EditorialShell from "../components/EditorialShell";
import ServicesCatalog from "../components/ServicesCatalog";
export const metadata:Metadata={title:"Услуги и цены | MULTUM AI",description:"AI-визуалы, дизайн, видео, сайты, агенты и автоматизация. Стартовые цены на услуги MULTUM AI."};
export default function ServicesPage(){return <EditorialShell active="services"><ServicesCatalog/></EditorialShell>;}
