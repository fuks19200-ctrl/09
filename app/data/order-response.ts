// Shared response validation for the existing order endpoint. No new backend.
export async function confirmedOrderNumber(response:Response):Promise<string>{
 let data:unknown;
 try{data=await response.json();}catch{throw Error("Не удалось подтвердить заявку. Повторите попытку.");}
 if(!data||typeof data!=="object"||Array.isArray(data))throw Error("Не удалось подтвердить заявку. Повторите попытку.");
 const result=data as {ok?:unknown;number?:unknown;error?:unknown};
 if(!response.ok||result.ok!==true){
  throw Error(typeof result.error==="string"&&result.error.trim()&&result.error.length<=300?result.error:"Не удалось подтвердить заявку. Повторите попытку.");
 }
 // Current service returns a queue number. Permit bounded string receipt identifiers
 // as well (including isolated QA fixtures); never accept arbitrary objects/booleans.
 const number=typeof result.number==="number"&&Number.isSafeInteger(result.number)&&result.number>0?String(result.number):typeof result.number==="string"&&/^[A-Za-z0-9][A-Za-z0-9-]{0,63}$/.test(result.number)?result.number:null;
 if(!number||/^0+$/.test(number))throw Error("Не удалось подтвердить заявку. Повторите попытку.");
 return number;
}
