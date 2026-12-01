import type {Metadata} from "next";
import {notFound} from "next/navigation";
import SiteNav from "../../../components/SiteNav";
import PortfolioContent from "../../../components/PortfolioContent";
import {portfolioCollections,collectionById} from "../../../data/portfolio-collections";
type Props={params:Promise<{collection:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return portfolioCollections.map(c=>({collection:c.id}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {collection}=await params;const item=collectionById(collection);return {title:(item?.title||"Коллекции")+" | MULTUM AI",description:item?.description};}
export default async function CollectionPage({params}:Props){const {collection}=await params;const item=collectionById(collection);if(!item)notFound();return <main className="site-background courses-page portfolio-page"><SiteNav active="portfolio"/><PortfolioContent standalone initialCollection={item.id}/></main>;}
