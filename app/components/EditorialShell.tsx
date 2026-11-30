import type {ReactNode} from "react";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import styles from "./EditorialHome.module.css";
export default function EditorialShell({active,children}:{active:"home"|"about"|"courses"|"portfolio"|"services"|"faq"|"account";children:ReactNode}){
 return <main className={styles.root} data-density={active==="account"?"product":active==="portfolio"?"creative":"editorial"}><a className={styles.skipLink} href="#page-content">К содержанию</a><SiteNav active={active} editorial/><div id="page-content" tabIndex={-1}/>{children}<SiteFooter/></main>;
}
