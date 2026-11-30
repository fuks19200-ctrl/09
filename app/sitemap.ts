import type {MetadataRoute} from "next";
import {siteOrigin} from "./data/seo";
import {courses,directions,programs} from "./data/courses";
import {serviceGroups} from "./data/services";
export const dynamic="force-static";
export default function sitemap():MetadataRoute.Sitemap{
 const paths=["/","/about/","/about/approach/","/courses/","/courses/advisor/","/lab/","/courses/programs/custom/","/services/","/services/all/","/services/project/","/portfolio/","/portfolio/works/","/faq/",...directions.map(d=>"/courses/"+d.slug+"/"),...programs.map(p=>"/courses/programs/"+p.theme+"/"),...courses.map(c=>"/courses/course/"+c.theme+"/"),...serviceGroups.map(g=>"/services/"+g.id+"/"),...["automotive","beauty","architecture","fashion","electronics","drinks","art","jewelry","interiors","portrait"].map(c=>"/portfolio/works/"+c+"/")];
 return [...new Set(paths)].map(path=>({url:siteOrigin+path}));
}
