import type {Metadata} from "next";
import EditorialShell from "../components/EditorialShell";
import PortfolioContent from "../components/PortfolioContent";
export const metadata:Metadata={title:"Портфолио | MULTUM AI",description:"Примеры визуалов, созданных с помощью нейросетей."};
export default function PortfolioPage(){return <EditorialShell active="portfolio"><PortfolioContent standalone editorial/></EditorialShell>;}
