import type {ImgHTMLAttributes} from "react";
import images from "../data/responsive-images.json";
type Variant={width:number;url:string;bytes:number};
type Entry={width:number;height:number;variants:Variant[]};
const manifest=images as Record<string,Entry>;
type Props=Omit<ImgHTMLAttributes<HTMLImageElement>,"srcSet"|"sizes"|"src">&{src?:string;sizes:string};
export default function ResponsiveImage({src,sizes,...props}:Props){
 let key=src||"";try{key=decodeURIComponent(key).normalize("NFC");}catch{}
 const entry=manifest[key];
 if(!entry?.variants.length)return <img src={src} {...props}/>;
 return <img src={entry.variants[entry.variants.length-1].url} srcSet={entry.variants.map(v=>v.url+" "+v.width+"w").join(", ")} sizes={sizes} width={entry.width} height={entry.height} {...props} data-responsive-image="true"/>;
}
