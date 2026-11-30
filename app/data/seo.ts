import type {Metadata} from "next";
// Use the confirmed public Vercel host until the custom domain is operational.
export const siteOrigin=(process.env.NEXT_PUBLIC_SITE_URL||"https://multum.vercel.app").replace(/\/+$/,"");
export const seo=(title:string,description:string,path:string):Metadata=>({title,description,alternates:{canonical:path},openGraph:{title,description,url:path,siteName:"MULTUM AI",locale:"ru_RU",type:"website",images:[{url:"/images/optimized/hero-1280.webp",alt:"MULTUM AI"}]},twitter:{card:"summary_large_image",title,description,images:["/images/optimized/hero-1280.webp"]}});
