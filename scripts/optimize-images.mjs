import sharp from "sharp";
import {mkdir,stat,writeFile,readdir,readFile} from "node:fs/promises";
import {join,relative} from "node:path";
import {createHash} from "node:crypto";
const dir="public/images",output=join(dir,"optimized");
await mkdir(output,{recursive:true});
const manifest={};
for(const [name,file,widths] of [
 ["hero","Взгляд сквозь оранжевые волны.png",[768,1280,1920,2560]],
 ["study-hero","multum-study-hero.png",[768,1280,1672]],
 ["founders","Модный дуэт в стиле M.png",[480,800,1280,1920]]
]){
 const src=join(dir,file),original=await stat(src),meta=await sharp(src).metadata();
 const actualWidths=[...new Set(widths.map(w=>Math.min(w,meta.width)))];
 manifest[name]={width:meta.width,height:meta.height,widths:actualWidths};
 for(const width of actualWidths){
  for(const format of ["webp","avif"]){
   const path=join(output,name+"-"+width+"."+format);
   const pipeline=sharp(src).rotate().resize({width,withoutEnlargement:true});
   await (format==="webp"?pipeline.webp({quality:87}):pipeline.avif({quality:65,effort:4})).toFile(path);
   const size=(await stat(path)).size;
   console.log("Image "+name+" "+width+" "+format+": "+size+" bytes (original "+original.size+", source "+meta.width+"x"+meta.height+")");
  }
 }
}

await writeFile("app/data/optimized-images.json",JSON.stringify(manifest,null,2));

// Generate responsive, content-addressed stills. Keep originals and all GIFs untouched.
const responsive={};const generated=new Map();
async function walk(folder){const rows=await readdir(folder,{withFileTypes:true});return (await Promise.all(rows.filter(r=>r.name!=="optimized").map(r=>r.isDirectory()?walk(join(folder,r.name)):[join(folder,r.name)]))).flat();}
let originalBytes=0,largestBytes=0;
for(const src of (await walk(dir)).sort()){
 if(!/\.(png|jpe?g|webp)$/i.test(src))continue;
 const size=(await stat(src)).size;if(size<100000)continue;
 const meta=await sharp(src).metadata();if(!meta.width||!meta.height||(meta.pages||1)>1)continue;
 const key=createHash("sha256").update(await readFile(src)).digest("hex").slice(0,24);
 const rotated=[5,6,7,8].includes(meta.orientation||1),width=rotated?meta.height:meta.width,height=rotated?meta.width:meta.height;
 if(!generated.has(key)){
  const variants=[];
  for(const w of [...new Set([480,800,1280].map(n=>Math.min(n,width)))]) {
   const name="photo-"+key+"-"+w+".webp";
   const result=await sharp(src).rotate().resize({width:w,withoutEnlargement:true}).webp({quality:85}).toFile(join(output,name));
   if(result.size<size)variants.push({width:w,url:"/images/optimized/"+name,bytes:result.size});
  }
  generated.set(key,variants);
 }
 const variants=generated.get(key);if(!variants.length)continue;
 const url="/images/"+relative(dir,src).split("/").map(encodeURIComponent).join("/");
 responsive[decodeURIComponent(url).normalize("NFC")]={width,height,variants};
 originalBytes+=size;largestBytes+=variants.at(-1).bytes;
}
await writeFile("app/data/responsive-images.json",JSON.stringify(responsive));
console.log("Responsive stills: "+Object.keys(responsive).length+" paths, "+generated.size+" unique sources. Largest variant totals (not network measurement): "+originalBytes+" -> "+largestBytes+" bytes.");
