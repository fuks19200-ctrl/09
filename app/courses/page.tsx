import type {Metadata} from "next";
import EditorialShell from "../components/EditorialShell";
import CoursesContent from "../components/CoursesContent";
export const metadata:Metadata={title:"Курсы | MULTUM AI",description:"Основные программы и специализированные курсы школы нейросетей MULTUM AI."};
export default function Courses(){return <EditorialShell active="courses"><CoursesContent/></EditorialShell>;}
