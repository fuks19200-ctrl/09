import {seo} from "../data/seo";
import type {Metadata} from "next";
import EditorialShell from "../components/EditorialShell";
import CoursesContent from "../components/CoursesContent";
export const metadata=seo("Курсы | MULTUM AI","Программы BASIC, ULTRA, специализированные курсы и индивидуальная программа.","/courses/");
export default function Courses(){return <EditorialShell active="courses"><CoursesContent/></EditorialShell>;}
