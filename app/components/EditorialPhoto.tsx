import type {ImgHTMLAttributes} from "react";
const variants={hero:[768,1280,1920,2560],founders:[480,800,1280,1920]} as const;
type Props=Omit<ImgHTMLAttributes<HTMLImageElement>,"srcSet"|"sizes">&{variant:keyof typeof variants;sizes:string};
export default function EditorialPhoto({variant,sizes,...props}:Props){
 const set=(format:string)=>variants[variant].map(w=>"/images/optimized/"+variant+"-"+w+"."+format+" "+w+"w").join(", ");
 return <picture><source type="image/avif" srcSet={set("avif")} sizes={sizes}/><source type="image/webp" srcSet={set("webp")} sizes={sizes}/><img {...props}/></picture>;
}
