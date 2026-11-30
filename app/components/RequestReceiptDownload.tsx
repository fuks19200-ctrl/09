"use client";
import styles from "./EditorialAccount.module.css";
export default function RequestReceiptDownload({number,kind}:{number:string;kind:"training"|"service"}){
 function download(){
  const text=["MULTUM AI","Подтверждение получения заявки","Номер заявки: "+number,"Тип: "+(kind==="training"?"Обучение":"AI-услуги"),"Заявка принята. Стоимость, состав и сроки уточнит менеджер.","Это не документ об оплате и не подтверждение доступа к курсам.","Контакты: https://t.me/multumai"].join("\n");
  const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="MULTUM-"+number.replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,64)+".txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <button type="button" className={styles.receiptDownload} onClick={download}>Скачать подтверждение заявки</button>;
}
