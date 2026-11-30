import {seo} from "../data/seo";
import type {Metadata} from "next";
import EditorialShell from "../components/EditorialShell";
import PortfolioContent from "../components/PortfolioContent";
export const metadata=seo("Портфолио | MULTUM AI","Примеры визуалов, созданных с помощью нейросетей.","/portfolio/");
export default function PortfolioPage(){return <EditorialShell active="portfolio"><PortfolioContent standalone editorial/></EditorialShell>;}
