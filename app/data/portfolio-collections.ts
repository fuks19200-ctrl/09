/** Seven editorial families; every currently published theme belongs to exactly one. */
export const portfolioCollections = [
 {id:"automotive",title:"Авто",shortTitle:"Авто",description:"AI-контент для автомобильных брендов",themes:["automotive"],cover:"multum-work-automotive-02.webp"},
 {id:"architecture",title:"Архитектура и интерьер",shortTitle:"Интерьер",description:"Пространства, формы и визуализации",themes:["architecture","interiors"],cover:"multum-work-interiors-02.webp"},
 {id:"fashion",title:"Fashion и портреты",shortTitle:"Fashion",description:"Редакционные съёмки и визуальные истории",themes:["fashion","portrait"],cover:"multum-work-fashion-03.webp"},
 {id:"beauty",title:"Бьюти",shortTitle:"Бьюти",description:"Косметика и парфюмерия",themes:["beauty"],cover:"multum-work-beauty-04.webp"},
 {id:"products",title:"Предметная съёмка",shortTitle:"Предметы",description:"Электроника и ювелирные украшения",themes:["electronics","jewelry"],cover:"multum-work-electronics-02.webp"},
 {id:"drinks",title:"Напитки",shortTitle:"Напитки",description:"Предметные истории для HoReCa",themes:["drinks"],cover:"multum-work-drinks-02.webp"},
 {id:"art",title:"Искусство",shortTitle:"Арт",description:"Скульптура и концептуальные визуалы",themes:["art"],cover:"multum-work-art-02.webp"}
] as const;
export type CollectionId=typeof portfolioCollections[number]["id"];
export function collectionById(id:string){return portfolioCollections.find(c=>c.id===id);}
export function matchesCollection(id:string,theme:string){const c=collectionById(id);return c? (c.themes as readonly string[]).includes(theme):id===theme;}
