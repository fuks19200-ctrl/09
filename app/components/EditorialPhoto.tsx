import type {ImgHTMLAttributes} from "react";
import variants from "../data/optimized-images.json";
type Props=Omit<ImgHTMLAttributes<HTMLImageElement>,"srcSet"|"sizes">&{variant:keyof typeof variants;sizes:string};
export default function EditorialPhoto({variant,sizes,...props}:Props){
 const set=(format:string)=>variants[variant].widths.map(w=>"/images/optimized/"+variant+"-"+w+"."+format+" "+w+"w").join(", ");
 return <picture><source type="image/avif" srcSet={set("avif")} sizes={sizes}/><source type="image/webp" srcSet={set("webp")} sizes={sizes}/><img width={variants[variant].width} height={variants[variant].height} {...props}/></picture>;
}
