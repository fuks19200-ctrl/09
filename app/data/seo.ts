import type {Metadata} from "next";
// Canonical production identity is the user-designated domain; previews are noindex.
// NEXT_PUBLIC_SITE_URL can override for an explicitly authorized alternate release.
export const siteOrigin=(process.env.NEXT_PUBLIC_SITE_URL||"https://multum.online").replace(/\/+$/,"");
export const seo=(title:string,description:string,path:string):Metadata=>({title,description,alternates:{canonical:path},openGraph:{title,description,url:path,siteName:"MULTUM AI",locale:"ru_RU",type:"website",images:[{url:"/images/optimized/hero-1280.webp",alt:"MULTUM AI"}]},twitter:{card:"summary_large_image",title,description,images:["/images/optimized/hero-1280.webp"]}});
