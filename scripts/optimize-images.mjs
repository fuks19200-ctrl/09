import sharp from "sharp";
import {mkdir,stat} from "node:fs/promises";
import {join} from "node:path";
const dir="public/images",output=join(dir,"optimized");
await mkdir(output,{recursive:true});
for(const [name,file,widths] of [
 ["hero","Взгляд сквозь оранжевые волны.png",[768,1280,1920,2560]],
 ["founders","Модный дуэт в стиле M.png",[480,800,1280,1920]]
]){
 const src=join(dir,file),original=await stat(src),meta=await sharp(src).metadata();
 for(const width of widths){
  for(const format of ["webp","avif"]){
   const path=join(output,name+"-"+width+"."+format);
   const pipeline=sharp(src).rotate().resize({width,withoutEnlargement:true});
   await (format==="webp"?pipeline.webp({quality:87}):pipeline.avif({quality:65,effort:4})).toFile(path);
   const size=(await stat(path)).size;
   console.log("Image "+name+" "+width+" "+format+": "+size+" bytes (original "+original.size+", source "+meta.width+"x"+meta.height+")");
  }
 }
}
