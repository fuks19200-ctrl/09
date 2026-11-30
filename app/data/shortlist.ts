import {courses} from "./courses";
export const shortlistKey="multum-shortlist-v1";
export function readShortlist():string[]{try{const raw:unknown=JSON.parse(localStorage.getItem(shortlistKey)||"[]");return Array.isArray(raw)?Array.from(new Set(raw.filter((id):id is string=>typeof id==="string"&&courses.some(c=>c.theme===id)))):[];}catch{return [];}}
export function writeShortlist(ids:string[]){try{localStorage.setItem(shortlistKey,JSON.stringify(ids));return true;}catch{return false;}}
