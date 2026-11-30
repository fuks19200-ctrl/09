import {seo} from "../data/seo";
import type {Metadata} from "next";
import EditorialShell from "../components/EditorialShell";
import ServicesCatalog from "../components/ServicesCatalog";
export const metadata=seo("Услуги и цены | MULTUM AI","AI-визуалы, дизайн, видео, сайты, агенты и автоматизация. Стартовые цены на услуги.","/services/");
export default function ServicesPage(){return <EditorialShell active="services"><ServicesCatalog/></EditorialShell>;}
