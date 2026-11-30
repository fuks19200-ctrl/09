import {test,expect} from "@playwright/test";
const routes=["/","/about/","/courses/","/courses/programs/basis/","/courses/programs/ultra/","/courses/programs/custom/","/lab/","/services/","/services/visual/","/services/project/","/portfolio/works/","/account/","/faq/"];
test.beforeEach(async({page})=>{
 // No request can reach real Supabase, Telegram, or other external services.
 await page.route("**/*",async route=>{const u=new URL(route.request().url());if(u.hostname==="127.0.0.1"||u.protocol==="data:")return route.continue();return route.abort();});
});
for(const [width,height] of [[320,740],[390,844],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1440]]){
 test("responsive navigation and page bounds "+width+"x"+height,async({page},info)=>{
  await page.setViewportSize({width,height});
  for(const path of routes){
   const response=await page.goto(path);
   expect(response?.status(),path).toBe(200);
   await expect(page.locator("main")).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path).toBeTruthy();
   if(path==="/"){
    const photo=page.getByRole("img",{name:"Основательницы MULTUM AI"}).first();
    await expect.poll(()=>photo.evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBeTruthy();
    await page.screenshot({path:info.outputPath("home-"+width+".png")});
    if([390,768,1440].includes(width))await page.screenshot({path:info.outputPath("home-full-"+width+".png"),fullPage:true});
   }
  }
  await page.goto("/");
  if(width<=1199){await page.getByRole("button",{name:"Открыть меню"}).click();await expect(page.getByRole("navigation",{name:"Основная навигация"})).toBeVisible();}
  await page.getByRole("link",{name:"Courses",exact:true}).click();
  await expect(page).toHaveURL(/\/courses\/$/);
 });
}
test("site search opens, filters and navigates",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Поиск по сайту"}).click();
 const dialog=page.getByRole("dialog",{name:"Поиск по сайту"});
 await expect(dialog).toBeVisible();
 await dialog.getByRole("searchbox").fill("BASIC");
 await dialog.locator('a[href="/courses/programs/basis/"]').click();
 await expect(page).toHaveURL(/\/courses\/programs\/basis\/$/);
});
test("regular cart persists, removes course",async({page})=>{
 await page.goto("/courses/programs/basis/");
 await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();
 await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});
 await expect(cart.getByText("BASIC",{exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 await cart.getByRole("button",{name:"Удалить BASIC"}).click();
 await expect(cart.getByText("Выберите курсы — они появятся здесь.")).toBeVisible();
});
test("custom program discount and minimum",async({page})=>{
 await page.goto("/courses/programs/custom/");
 const names=["Создание контента","Дизайн и брендинг","Видео и анимация"];
 for(const name of names)await page.getByRole("button",{name:"Добавить в корзину: "+name}).click();
 await page.getByRole("button",{name:"Открыть корзину",exact:true}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});
 await expect(cart.getByText("Минимальное количество курсов выбрано.")).toBeVisible();
 await expect(cart.getByText(/30[\s\u00a0\u202f]420 ₽/)).toBeVisible();
 await cart.getByRole("button",{name:"Сформировать программу"}).click();
 await expect(cart.getByText(/Программа собрана/)).toBeVisible();
 await cart.getByRole("button",{name:"Удалить Видео и анимация"}).click();
 await expect(cart.getByRole("button",{name:"Сформировать программу"})).toBeDisabled();
});
test("registration questionnaire and recovery UI",async({page})=>{
 await page.goto("/account/");
 await page.getByRole("button",{name:"Забыли пароль?"}).click();
 await expect(page.getByRole("heading",{name:"Восстановление пароля"})).toBeVisible();
 await page.getByRole("button",{name:"Назад",exact:true}).click();
 await page.getByRole("button",{name:"Регистрация",exact:true}).click();
 for(let i=0;i<11;i++){
  const heading=page.locator("#account-title");await expect(heading).toBeVisible();
  if(i===0||i===1||i===6||i===8){await page.getByRole("textbox").fill(i<2?"Тест":"Дизайн и контент");}
  else if(i===2){await page.getByRole("spinbutton").fill("24");}
  else{await page.locator('main button[aria-pressed="false"]').first().click();}
  await page.getByRole("button",{name:i===10?"Готово":"Далее",exact:true}).click();
 }
 await expect(page.getByRole("heading",{name:"Создайте аккаунт"})).toBeVisible();
 await page.getByRole("button",{name:"Посмотреть мой профиль и рекомендации"}).click();
 await expect(page.getByRole("heading",{name:"Тест Тест"})).toBeVisible();
 await expect(page.getByText(/аккаунт ещё не создан/)).toBeVisible();
});
test("order form retry, consent and request id with mocked API",async({page})=>{
 const requests:any[]=[];
 await page.route("**/functions/v1/submit-order",async route=>{
  if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}
  requests.push(route.request().postDataJSON());
  await route.fulfill({status:requests.length===1?503:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify(requests.length===1?{ok:false,error:"Тестовый сбой"}:{ok:true,number:"QA-001"})});
 });
 await page.goto("/services/project/");
 await page.getByLabel("Количество базовых пакетов").fill("2");
 await expect(page.getByText(/1[\s\u00a0\u202f]100 ₽/,{exact:true})).toBeVisible();
 await page.getByRole("button",{name:/Передать проект менеджеру/}).click();
 const dialog=page.getByRole("dialog",{name:"Запрос на услугу"});
 await dialog.getByLabel("Ваше имя").fill("QA Test");
 await dialog.getByLabel("Телефон или Telegram").fill("@test_only");
 await dialog.getByLabel("Расскажите о проекте").fill("Тестовая заявка, не отправлять в производство.");
 await dialog.getByRole("checkbox").check();
 await dialog.getByRole("button",{name:"Отправить заявку"}).click();
 await expect(dialog.getByRole("alert")).toHaveText("Тестовый сбой");
 await dialog.getByRole("button",{name:"Отправить заявку"}).click();
 await expect(dialog.getByText(/QA-001/)).toBeVisible();
 const serviceDownload=page.waitForEvent("download");await dialog.getByRole("button",{name:"Скачать подтверждение заявки"}).click();expect((await serviceDownload).suggestedFilename()).toBe("MULTUM-QA-001.txt");
 expect(requests).toHaveLength(2);expect(requests[0].request_id).toBe(requests[1].request_id);expect(requests[0]).toEqual(requests[1]);expect(requests[1].consent).toBe(true);expect(requests[1].attribution).toBeUndefined();
});
test("gallery viewer and keyboard navigation",async({page})=>{
 await page.goto("/portfolio/works/");
 const card=page.getByRole("link",{name:/^Открыть:/}).first();await card.click();
 const close=page.getByRole("button",{name:"Закрыть просмотр"});await expect(close).toBeVisible();
 await page.keyboard.press("ArrowRight");await expect(close).toBeVisible();
 await page.keyboard.press("Escape");await expect(close).not.toBeVisible();
});

test("training application without payment uses existing order endpoint",async({page})=>{
 const requests:any[]=[];
 await page.route("**/functions/v1/submit-order",async route=>{
  if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}
  requests.push(route.request().postDataJSON());
  await route.fulfill({status:requests.length===1?503:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify(requests.length===1?{ok:false,error:"Тестовый сбой"}:{ok:true,number:"QA-TRAINING-001"})});
 });
 await page.goto("/courses/programs/basis/");
 await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();
 await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});
 await cart.getByRole("button",{name:"Оформить заявку на обучение"}).click();
 await cart.getByLabel("Ваше имя (обязательно)").fill("QA Test");
 await cart.getByLabel("Телефон или Telegram (обязательно)").fill("@test_only");
 await cart.getByRole("checkbox").check();
 await cart.getByRole("button",{name:"Отправить заявку на обучение"}).click();
 await expect(cart.getByRole("alert")).toContainText("Тестовый сбой");
 await cart.getByRole("button",{name:"Повторить отправку"}).click();
 await expect(cart.getByRole("status")).toContainText("QA-TRAINING-001");
 const trainingDownload=page.waitForEvent("download");await cart.getByRole("button",{name:"Скачать подтверждение заявки"}).click();expect((await trainingDownload).suggestedFilename()).toBe("MULTUM-QA-TRAINING-001.txt");
 expect(requests).toHaveLength(2);expect(requests[0]).toEqual(requests[1]);expect(requests[1].description).toContain("BASIC [basis]");expect(requests[1].consent).toBe(true);
});


test("Neurovisual and Soft Precision design tokens are applied",async({page})=>{
 await page.goto("/");
 const hero=page.getByRole("link",{name:"Выбрать обучение",exact:true}).first();
 await expect(hero).toHaveCSS("background-color","rgb(244, 119, 50)");
 await expect(hero).toHaveCSS("border-radius","16px");
 await expect(hero).toHaveCSS("min-height","48px");
 await page.goto("/courses/");
 for(const [name,color] of [["BASIC","rgb(184, 200, 176)"],["ULTRA","rgb(23, 61, 50)"],["Своя программа","rgb(244, 119, 50)"]]){
  const card=page.locator("article").filter({has:page.getByRole("heading",{name,exact:true})});
  await expect(card).toHaveCSS("background-color",color);await expect(card).toHaveCSS("border-radius","16px");
 }
 await page.goto("/account/");
 await expect(page.getByLabel("Email",{exact:true})).toHaveCSS("border-radius","12px");
});


test("typography scale and text spacing",async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto("/");
 await expect(page.locator("#home-title")).toHaveCSS("font-size","112px");
 await expect(page.locator("#home-title")).toHaveCSS("font-weight","700");
 await expect(page.locator("body")).toHaveCSS("font-size","16px");
 await page.goto("/account/");await expect(page.locator("main")).toHaveAttribute("data-density","product");
 await expect(page.locator("#account-title")).toHaveCSS("font-size","32px");
 await page.setViewportSize({width:390,height:844});
 for(const path of ["/","/courses/","/account/","/services/project/","/faq/"]){
 await page.goto(path);await page.addStyleTag({content:"*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important;}p{margin-bottom:2em!important;}"});
 await expect(page.locator("main")).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path).toBeTruthy();
 }
});


test("attention hierarchy keeps a single primary hero action and visible alternative",async({page})=>{
 await page.goto("/");const hero=page.locator('[data-attention-scope="hero"]');
 await expect(hero.locator('[data-attention="V1"]')).toHaveCount(1);
 await expect(hero.locator('[data-attention="V2"]')).toHaveCount(1);
 await expect(hero.getByRole("link",{name:"Выбрать обучение"})).toHaveCSS("background-color","rgb(244, 119, 50)");
 await expect(hero.getByRole("link",{name:"Платформа"})).toBeVisible();
 await expect(hero.locator('[data-attention="V5"]')).toHaveCSS("pointer-events","none");
 await hero.getByRole("link",{name:"Выбрать обучение"}).focus();
 await expect(hero.getByRole("link",{name:"Выбрать обучение"})).toHaveCSS("outline-width","3px");
 for(const track of await page.locator('[data-attention-motion="portfolio"]').all())await expect(track).toHaveCSS("animation-name","none");
 await page.goto("/services/project/");await expect(page.locator('[data-attention-scope="project"] [data-attention="V2"]')).toHaveCount(1);
});

test("restored portfolio has parallel opposing vertical lanes and pause control",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.setViewportSize({width:1440,height:900});await page.goto("/portfolio/");
 const wall=page.locator('[data-attention-scope="portfolio"]');
 await expect(wall.locator('[data-portfolio-lane]')).toHaveCount(5);
 const tracks=wall.locator('[data-attention-motion="portfolio"]');
 await expect(tracks.nth(0)).toHaveCSS("animation-direction","normal");
 await expect(tracks.nth(1)).toHaveCSS("animation-direction","reverse");
 await expect(tracks.nth(0)).toHaveCSS("animation-play-state","running");
 await wall.getByRole("button",{name:"Остановить движение"}).click();
 await expect(tracks.nth(0)).toHaveCSS("animation-play-state","paused");
 await wall.getByRole("button",{name:"Возобновить движение"}).click();
 await expect(tracks.nth(0)).toHaveCSS("animation-play-state","running");
 await page.setViewportSize({width:390,height:844});await expect(wall.locator('[data-portfolio-lane]:visible')).toHaveCount(3);
 await expect(wall.getByRole("link",{name:"Все работы"})).toBeVisible();
 await page.emulateMedia({reducedMotion:"reduce"});await expect(tracks.nth(0)).toHaveCSS("animation-name","none");
});


test("master protocol hero, footer, fonts and action contrast states",async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto("/");
 const hero=page.locator('[data-attention-scope="hero"]'),cta=hero.getByRole("link",{name:"Выбрать обучение"});
 await expect(hero.getByText("Мыслить | Создавать | Опережать",{exact:true})).toBeVisible();
 await expect(hero.getByRole("link")).toHaveCount(2);
 await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>[...document.fonts].some(f=>/montserrat/i.test(f.family)&&f.status==="loaded"))).toBeTruthy();
 await cta.hover();await expect(cta).toHaveCSS("background-color","rgb(227, 99, 36)");
 const box=await cta.boundingBox();if(!box)throw Error("CTA missing");await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await expect(cta).toHaveCSS("background-color","rgb(199, 76, 23)");await expect(cta).toHaveCSS("color","rgb(255, 255, 255)");await page.mouse.move(0,0);await page.mouse.up();
 await expect(page.getByRole("contentinfo",{name:"Контакты и разделы MULTUM"})).toBeVisible();
 for(const width of [320,390,768]){await page.setViewportSize({width,height:844});await page.goto("/");const photo=hero.getByRole("img",{name:"Основательницы MULTUM AI"});await expect(photo).toHaveCSS("object-fit","cover");expect(await photo.evaluate((img:HTMLImageElement)=>img.naturalWidth>0)).toBeTruthy();expect(await hero.evaluate(el=>[...el.querySelectorAll('a')].every(a=>{const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}))).toBeTruthy();}
});


test("Visual Conversion 4 program comparison and transparent detail",async({page},info)=>{
 for(const width of [320,390,768,1440]){
 await page.setViewportSize({width,height:900});await page.goto("/courses/");
 const comparison=page.getByRole("region",{name:"Сравнение программ обучения"});
 await expect(comparison.locator("article")).toHaveCount(3);
 for(const card of await comparison.locator("article").all()){await expect(card.getByText("Что изучаем",{exact:true})).toBeVisible();await expect(card.getByText("Кому подходит",{exact:true})).toBeVisible();await expect(card.getByText("Стоимость",{exact:true})).toBeVisible();await expect(card.getByRole("link")).toBeVisible();}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 if([390,768,1440].includes(width)){await comparison.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath("courses-"+width+".png"),fullPage:true});}
 }
 await page.goto("/courses/");await page.getByRole("link",{name:"Подробнее: BASIC",exact:true}).click();await expect(page).toHaveURL(/\/courses\/programs\/basis\/$/);
 await expect(page.getByText("7 900 ₽",{exact:true})).toBeVisible();await expect(page.getByRole("heading",{name:"Как записаться на обучение"})).toBeVisible();await expect(page.getByText("Добавление в корзину не означает оплату.",{exact:false})).toBeVisible();
 await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();await expect(page.getByRole("button",{name:"Открыть корзину: BASIC"})).toHaveText("Перейти в корзину ✓");await page.getByRole("button",{name:"Открыть корзину: BASIC"}).click();await expect(page.getByRole("dialog",{name:"Корзина"})).toBeVisible();
});


test("service detail links scope, starting price and request without false case claims",async({page},info)=>{
 await page.goto("/services/visual/");await expect(page.getByRole("heading",{name:"Как формируется стоимость"})).toBeVisible();
 await expect(page.getByText("Визуальные концепции MULTUM — примеры возможного оформления, не отчёты о клиентских проектах.")).toBeVisible();
 const example=page.locator("article").filter({has:page.getByRole("heading",{name:"Предметная съёмка",exact:true})});
 await expect(example.getByText("Один рекламный кадр товара")).toBeVisible();await expect(example.getByText(/от 1[\s\u00a0\u202f]750 ₽/)).toBeVisible();
 await example.getByRole("button",{name:"Обсудить идею: Предметная съёмка"}).click();const dialog=page.getByRole("dialog",{name:"Запрос на услугу"});await expect(dialog.getByRole("heading",{name:"Предметная нейрофотография"})).toBeVisible();await expect(dialog.getByText("Один рекламный кадр товара")).toBeVisible();await page.keyboard.press("Escape");
 await page.goto("/services/design/");await expect(page.getByText("Варианты результата и базовые объёмы из каталога услуг.",{exact:false})).toBeVisible();
 await expect(page.getByRole("heading",{name:"От задачи к проекту."})).toBeVisible();
 for(const width of [390,768,1440]){await page.setViewportSize({width,height:900});await page.goto("/services/visual/");await page.screenshot({path:info.outputPath("services-"+width+".png"),fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();}
});


test("Product clarity: password visibility, questionnaire progress and conditional cart action",async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/account/");const password=page.getByLabel("Пароль",{exact:true});await password.fill("test-password");await page.getByRole("button",{name:"Показать пароль"}).click();await expect(password).toHaveAttribute("type","text");await page.getByRole("button",{name:"Скрыть пароль"}).click();await expect(password).toHaveAttribute("type","password");await page.screenshot({path:info.outputPath("account-390.png")});
 await page.getByRole("button",{name:"Регистрация",exact:true}).click();await expect(page.getByRole("progressbar",{name:"Прогресс анкеты"})).toHaveAttribute("value","1");await page.getByRole("textbox").fill("Тест");await page.getByRole("button",{name:"Далее",exact:true}).click();await expect(page.getByRole("progressbar",{name:"Прогресс анкеты"})).toHaveAttribute("value","2");
 await page.goto("/courses/programs/custom/");await page.getByRole("button",{name:"Добавить в корзину: Создание контента"}).click();await page.getByRole("button",{name:"Открыть корзину",exact:true}).click();const cart=page.getByRole("dialog",{name:"Корзина"});await expect(cart.getByRole("progressbar",{name:"Курсы для своей программы"})).toHaveAttribute("aria-valuenow","1");await expect(cart.getByText(/Возможная экономия/)).toBeVisible();await expect(cart.getByRole("button",{name:"Сформировать программу"})).toBeDisabled();await expect(cart.locator('[data-attention="V2"]')).toHaveCount(1);await expect(cart.getByRole("link",{name:"Продолжить выбор"})).toHaveAttribute("data-attention","V2");await page.screenshot({path:info.outputPath("cart-390.png")});
});

test("Material realism and distinct brand arcs are decorative and respect motion preference",async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/courses/");
 const header=page.locator('[data-material="glass"]');await expect(header).toBeVisible();
 await header.hover({position:{x:200,y:12}});await expect(header).toHaveAttribute("data-light-tracking","true");
 await page.mouse.move(300,250);await expect(header).not.toHaveAttribute("data-light-tracking","true");
 const arcs=page.locator('[data-brand-signature="intelligence-arc"]');await expect(arcs).toHaveCount(3);
 const xs=await arcs.evaluateAll(nodes=>nodes.map(n=>n.querySelector("circle")?.getAttribute("cx")));
 expect(xs).toEqual(["16","84","50"]);for(const arc of await arcs.all()){await expect(arc).toHaveAttribute("aria-hidden","true");await expect(arc).toHaveCSS("pointer-events","none");}
 await page.emulateMedia({reducedMotion:"reduce"});await header.hover({position:{x:200,y:12}});await expect(header).not.toHaveAttribute("data-light-tracking","true");
 await page.screenshot({path:info.outputPath("material-courses-1440.png"),fullPage:true});
});

test("Editorial rhythm and real responsive grid preserve navigation and portfolio",async({page},info)=>{
 await page.setViewportSize({width:1440,height:900});await page.goto("/");
 const sections=page.locator('main > section[data-rhythm]');
 expect(await sections.evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-rhythm")))).toEqual(["attraction","identity","confidence","exploration","creativity","proof","decision"]);
 const identity=page.locator('[data-rhythm="identity"]').first();
 await expect(identity).toHaveCSS("background-color","rgb(255, 255, 255)");
 await expect(page.locator('[data-rhythm="confidence"]')).toHaveCSS("background-color","rgb(23, 61, 50)");
 for(const [width,cols] of [[1440,12],[768,8],[390,4]]){
  await page.setViewportSize({width,height:900});await page.goto("/");
  expect(await identity.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(cols);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
 await page.goto("/courses/");
 const titles=await page.locator("main h2").allTextContents();
 expect(titles.findIndex(t=>t.includes("Выберите своё направление"))).toBeLessThan(titles.findIndex(t=>t.includes("Мыслить.")));
 await expect(page.getByRole("heading",{name:"Как записаться на обучение"})).toHaveCount(1);
 for(const path of ["/about/","/about/approach/","/services/","/courses/"]){await page.setViewportSize({width:1440,height:900});await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();await page.screenshot({path:info.outputPath("rhythm-"+path.replaceAll("/","-")+".png"),fullPage:true});}
});


test("visual QA regressions: readable password toggle and aligned program facts",async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/account/");const toggle=page.getByRole("button",{name:"Показать пароль"});await expect(toggle).toHaveCSS("color","rgb(24, 27, 25)");await expect(toggle).toHaveCSS("background-color","rgb(255, 255, 255)");await page.screenshot({path:info.outputPath("final-account-390.png")});
 await page.goto("/courses/programs/custom/");await page.getByRole("button",{name:"Добавить в корзину: Создание контента"}).click();await page.getByRole("button",{name:"Открыть корзину",exact:true}).click();const savings=page.getByText(/Возможная экономия/).locator("..").locator("span").last();await expect(savings).toHaveCSS("white-space","nowrap");await page.screenshot({path:info.outputPath("final-cart-390.png")});
 await page.setViewportSize({width:1440,height:900});await page.goto("/courses/");await page.evaluate(()=>document.fonts.ready);const cards=page.locator("[data-program]");for(const label of ["Что изучаем","Кому подходит","Стоимость"]){const ys=await cards.locator("dt").filter({hasText:label}).evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().top));expect(ys).toHaveLength(3);expect(Math.max(...ys)-Math.min(...ys)).toBeLessThanOrEqual(2);}
 await page.screenshot({path:info.outputPath("final-courses-1440.png"),fullPage:true});
});


test("privacy settings remain available without floating over primary actions",async({page})=>{
 await page.goto("/about/");const footer=page.getByRole("contentinfo",{name:"Контакты и разделы MULTUM"});const settings=footer.getByRole("button",{name:"Настройки аналитики"});await expect(settings).toBeVisible();await expect(settings.locator("..")).toHaveCSS("position","relative");await settings.click();const dialog=page.getByRole("dialog",{name:"Настройки аналитики"});await expect(dialog).toBeVisible();await dialog.getByRole("button",{name:"Не разрешать",exact:true}).click();await expect(dialog).not.toBeVisible();expect(await page.evaluate(()=>localStorage.getItem("multum_metrics_consent_v1"))).toBe("no");await page.goto("/courses/");await page.getByRole("button",{name:"Настройки аналитики"}).click();await expect(dialog.getByText("Текущий выбор: не разрешено.",{exact:true})).toHaveCount(1);await dialog.getByRole("button",{name:"Не разрешать UTM",exact:true}).click();expect(await page.evaluate(()=>localStorage.getItem("multum_order_attribution_consent_v1"))).toBe("no");await expect(dialog.getByText("Текущий выбор: не разрешено.",{exact:true})).toHaveCount(2);
});


test("responsive stills use smaller derivatives while gallery originals remain accessible",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/portfolio/works/");
 const card=page.locator('a').filter({has:page.locator('img[data-responsive-image="true"]')}).filter({has:page.locator('img[alt]:not([alt=""])')}).first();
 await card.scrollIntoViewIfNeeded();const photo=card.locator('img');await expect(photo).toHaveAttribute("srcset",/photo-/);await expect.poll(()=>photo.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBeTruthy();
 expect(await photo.evaluate((img:HTMLImageElement)=>img.currentSrc)).toContain("/images/optimized/photo-");
 const original=await card.getAttribute("href");expect(original).not.toContain("/optimized/");await card.click();const dialog=page.locator("dialog[open]");await expect(dialog.getByRole("link",{name:"Открыть оригинал"})).toHaveAttribute("href",original!);
 await page.keyboard.press("Escape");await page.goto("/about/approach/");const portrait=page.locator('img[data-responsive-image="true"]').first();await expect(portrait).toHaveAttribute("srcset",/480w/);
});


test("home services teaser uses compact commercial photography",async({page},info)=>{
 for(const width of [390,1440]){await page.setViewportSize({width,height:900});await page.goto("/");const teaser=page.getByRole("region",{name:"Создаём. Воплощаем."});const photo=teaser.getByRole("img",{name:"Рекламный AI-визуал: чёрные наушники в оранжевом свете"});await teaser.scrollIntoViewIfNeeded();await expect.poll(()=>photo.evaluate((i:HTMLImageElement)=>i.complete&&i.naturalWidth>0)).toBeTruthy();const box=await photo.boundingBox();expect(box!.height).toBeLessThanOrEqual(width===390?280:380);const section=await teaser.boundingBox();expect(section!.height).toBeLessThan(650);await expect(teaser.getByRole("link",{name:"Подробнее об услугах"})).toHaveAttribute("href","/services/");await teaser.screenshot({path:info.outputPath("compact-services-"+width+".png")});}
});


test("orange brand revision removes lavender surfaces and preserves contrast",async({page},info)=>{await page.setViewportSize({width:1440,height:900});await page.goto("/");const hero=page.locator('[data-attention-scope="hero"]');await expect(hero.locator("h1 span")).toHaveCSS("color","rgb(164, 61, 18)");const portfolio=page.locator('[data-attention-scope="portfolio"]');await expect(portfolio).toHaveCSS("background-color","rgb(247, 245, 240)");await expect(portfolio.getByRole("link",{name:"Все работы"})).toHaveCSS("background-color","rgb(244, 119, 50)");const contact=page.locator('section[aria-labelledby="editorial-contact-title"]');await expect(contact).toHaveCSS("background-color","rgb(244, 119, 50)");await expect(contact.getByRole("link",{name:"Консультация"})).toHaveCSS("color","rgb(255, 255, 255)");await contact.scrollIntoViewIfNeeded();await contact.screenshot({path:info.outputPath("orange-contact.png")});await page.goto("/courses/");await expect(page.locator('[data-program="custom"]')).toHaveCSS("background-color","rgb(244, 119, 50)");});


test("AI Lab map, local shortlist, prompt and knowledge base",async({page})=>{await page.goto("/lab/");await page.getByRole("button",{name:/Творчество и дизайн/}).click();await page.getByRole("button",{name:"Сохранить курс: Создание контента"}).click();await expect(page.getByRole("button",{name:"Убрать из списка: Создание контента"})).toHaveAttribute("aria-pressed","true");await page.reload();await expect(page.getByRole("button",{name:"Удалить из списка: Создание контента"})).toBeVisible();await page.getByLabel("Что нужно сделать").fill("Написать описание товара");await page.getByLabel("Для кого").fill("Покупатели");await page.getByRole("button",{name:"Собрать промпт"}).click();await expect(page.locator("pre")).toContainText("Написать описание товара");await expect(page.locator("pre")).toContainText("Покупатели");await page.getByText("Галлюцинация",{exact:true}).click();await expect(page.getByText(/Правдоподобный, но неверный/)).toBeVisible();await page.goto("/courses/course/creator/");await expect(page.getByRole("heading",{name:"Что можно попробовать"})).toBeVisible();});


test("essential hero copy never depends on entrance animation",async({page})=>{await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/");const hero=page.locator('[data-attention-scope="hero"]');await expect(hero.locator("h1")).toBeVisible();await expect(hero.locator("h1").locator("..")).toHaveCSS("opacity","1");await expect(hero.locator("h1").locator("..")).toHaveCSS("animation-name","none");await expect(hero.getByRole("link",{name:"Выбрать обучение"})).toBeVisible();});


test("portfolio mobile geometry is correct before hydration",async({browser})=>{const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},reducedMotion:"reduce"});try{const page=await context.newPage();await page.route("**/*",r=>new URL(r.request().url()).hostname==="127.0.0.1"?r.continue():r.abort());await page.goto("http://127.0.0.1:4173/portfolio/");await expect(page.locator('[data-portfolio-lane]:visible')).toHaveCount(3);await expect(page.getByRole("link",{name:"Все работы"})).toBeVisible();}finally{await context.close();}});


test("campaign showcase excludes rural architecture and motion control clears cart",async({page})=>{await page.emulateMedia({reducedMotion:"no-preference"});await page.setViewportSize({width:390,height:844});await page.goto("/portfolio/");const wall=page.locator('[data-attention-scope="portfolio"]');const assets=await wall.locator("[data-showcase-source]").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-showcase-source")));expect(assets.some(s=>s?.includes("architecture-04.webp"))).toBeTruthy();expect(assets.some(s=>/architecture-0[123]\.webp$/.test(s||""))).toBeFalsy();const toggle=wall.getByRole("button",{name:"Остановить движение"});await toggle.scrollIntoViewIfNeeded();const a=await toggle.boundingBox(),b=await page.getByRole("button",{name:/Корзина, курсов:/}).boundingBox();expect(a&&b&&a.x+a.width<=b.x-8).toBeTruthy();await toggle.click();await expect(wall.getByRole("button",{name:"Возобновить движение",exact:true})).toBeVisible();});

test("saved courses are visible from account without signing in",async({page})=>{await page.goto("/lab/");await page.getByRole("button",{name:"Сохранить курс: Создание контента"}).click();await page.goto("/account/");await page.getByText("Сохранённые курсы из AI Lab",{exact:true}).click();const saved=page.getByRole("region",{name:"Сохранённые курсы"});await expect(saved.getByRole("link",{name:"Создание контента"})).toBeVisible();await saved.getByRole("button",{name:"Удалить сохранённый курс: Создание контента"}).click();await expect(saved.getByText("Пока нет сохранённых курсов.")).toBeVisible();await page.goto("/lab/");await expect(page.getByRole("button",{name:"Сохранить курс: Создание контента"})).toBeVisible();});


test("account semantic heading and canonical production metadata",async({page})=>{await page.goto("/account/");await expect(page.getByRole("heading",{name:"Вход",level:1})).toBeVisible();await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content",/noindex/);await page.goto("/courses/");await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://multum.online/courses/");await page.keyboard.press("Tab");await expect(page.getByRole("link",{name:"К содержанию"})).toBeFocused();await page.keyboard.press("Enter");await expect(page.locator("#page-content")).toBeFocused();});


test("preview notice is absent in local mocked checkout",async({page})=>{await page.goto("/courses/programs/basis/");await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();const cart=page.getByRole("dialog",{name:"Корзина"});await cart.getByRole("button",{name:"Оформить заявку на обучение"}).click();await expect(cart.getByRole("complementary",{name:"Ограничения тестовой версии"})).toHaveCount(0);});


test("training attribution is opt-in and excludes invalid campaign data",async({page})=>{
 const requests:any[]=[];
 await page.addInitScript(()=>localStorage.setItem("multum_order_attribution_consent_v1","yes"));
 await page.route("**/functions/v1/submit-order",async route=>{
  if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}
  requests.push(route.request().postDataJSON());
  await route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify({ok:true,number:"QA-ATTR-001"})});
 });
 await page.goto("/courses/programs/basis/?utm_source=Instagram&utm_campaign=AI_Creator&utm_term=not%40allowed");
 await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();
 await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});
 await cart.getByRole("button",{name:"Оформить заявку на обучение"}).click();
 await cart.getByLabel("Ваше имя (обязательно)").fill("QA Test");
 await cart.getByLabel("Телефон или Telegram (обязательно)").fill("@test_only");
 await cart.getByRole("checkbox").check();
 await cart.getByRole("button",{name:"Отправить заявку на обучение"}).click();
 await expect(cart.getByRole("status")).toContainText("QA-ATTR-001");
 expect(requests).toHaveLength(1);
 expect(requests[0].attribution).toEqual({utm_source:"instagram",utm_campaign:"ai_creator",landing:"/courses/programs/basis/",consent:true});
});


test("mobile menu Escape restores focus and OS 5 touch targets",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/");
 const toggle=page.locator('button[aria-controls="editorial-site-nav"]');await toggle.click();
 const nav=page.getByRole("navigation",{name:"Основная навигация"});
 const course=nav.getByRole("link",{name:"Courses",exact:true});
 await course.focus();await expect(course).toBeFocused();
 for(const target of [course,nav.getByRole("button",{name:"Поиск по сайту"})]){const b=await target.boundingBox();expect(b?.height).toBeGreaterThanOrEqual(48);}
 await page.keyboard.press("Escape");await expect(toggle).toBeFocused();await expect(toggle).toHaveAttribute("aria-expanded","false");
 await toggle.click();await nav.getByRole("button",{name:"Поиск по сайту"}).click();
 const search=page.getByRole("dialog",{name:"Поиск по сайту"});const close=search.getByRole("button",{name:"Закрыть"});await expect(close).toBeVisible();
 const b=await close.boundingBox();expect(b?.width).toBeGreaterThanOrEqual(48);expect(b?.height).toBeGreaterThanOrEqual(48);
 await page.keyboard.press("Escape");await expect(search).not.toBeVisible();await expect(nav.getByRole("button",{name:"Поиск по сайту"})).toBeFocused();await expect(toggle).toHaveAttribute("aria-expanded","true");
});

test("privacy and account disclosure maintain 48px targets at 320px",async({page})=>{
 await page.setViewportSize({width:320,height:740});await page.goto("/about/");
 await page.getByRole("button",{name:"Настройки аналитики"}).click();
 const privacy=page.getByRole("dialog",{name:"Настройки аналитики"});const close=privacy.getByRole("button",{name:"Закрыть",exact:true});const b=await close.boundingBox();expect(b?.width).toBeGreaterThanOrEqual(48);expect(b?.height).toBeGreaterThanOrEqual(48);await close.click();
 await page.goto("/account/");const disclosure=page.getByText("Сохранённые курсы из AI Lab",{exact:true});expect((await disclosure.boundingBox())?.height).toBeGreaterThanOrEqual(48);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});


test("editorial rhythm uses shared tokens and consistent form typography",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/courses/");
 const root=page.locator("main");
 expect(await root.evaluate(el=>getComputedStyle(el).getPropertyValue("--section-gap-editorial").trim())).toBe("48px");
 const decision=page.getByRole("heading",{name:"Как записаться на обучение"}).locator("..");
 await expect(decision).toHaveCSS("padding-top","48px");
 await page.goto("/services/project/");
 await page.getByRole("button",{name:/Передать проект менеджеру/}).click();
 const order=page.getByRole("dialog",{name:"Запрос на услугу"});
 await expect(order.getByLabel("Ваше имя")).toHaveCSS("font-size","16px");
 await expect(order.getByLabel("Расскажите о проекте")).toHaveCSS("font-size","16px");
 const close=order.getByRole("button",{name:"Закрыть",exact:true});
 await expect(close).toHaveCSS("width","48px");await expect(close).toHaveCSS("min-height","48px");await close.click();
 await page.goto("/portfolio/works/");await page.getByRole("link",{name:/^Открыть:/}).first().click();
 await expect(page.getByRole("button",{name:"Закрыть просмотр"})).toHaveCSS("width","48px");
 await expect(page.getByRole("button",{name:"Следующая работа"})).toHaveCSS("min-height","48px");
 await page.keyboard.press("Escape");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});


test("advisor explains a budget-safe beginner recommendation and routes to the existing cart",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/courses/advisor/");
 const submit=page.getByRole("button",{name:"Показать рекомендации"});await expect(submit).toBeDisabled();
 for(const name of ["Освоить ИИ с нуля","Не пользовался ИИ","Образование и другие сферы","До 2 часов в неделю","До 15 000 ₽"])await page.getByRole("button",{name,exact:true}).click();
 await submit.click();const result=page.getByLabel("Результат подбора");await expect(result.getByRole("heading",{name:"BASIC",exact:true})).toBeVisible();await expect(result).toContainText("Почему этот вариант");await expect(result).toContainText(/7[\s\u00a0\u202f]900 ₽/);
 await result.getByRole("link",{name:"Подробнее: BASIC"}).click();await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();await expect(page.getByRole("dialog",{name:"Корзина"})).toContainText("BASIC");
});

test("advisor does not upsell when no course matches budget and resets answers",async({page})=>{
 await page.goto("/courses/advisor/");for(const name of ["Автоматизировать бизнес","Уже применяю ИИ в работе","Бизнес и управление","2–5 часов в неделю","До 15 000 ₽"])await page.getByRole("button",{name,exact:true}).click();
 await page.getByRole("button",{name:"Показать рекомендации"}).click();await expect(page.getByLabel("Результат подбора")).toContainText("нет подходящего варианта");await expect(page.getByRole("link",{name:/Подробнее:/})).toHaveCount(0);
 await page.getByRole("button",{name:"Сбросить ответы"}).click();await expect(page.getByRole("button",{name:"Показать рекомендации"})).toBeDisabled();
});


test("First Success practice opens from a course, requires a draft and supports revision",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/courses/course/video/");
 await page.getByRole("link",{name:/Попробовать это задание/}).click();
 const practice=page.getByRole("region",{name:"Ваш первый практический шаг."});
 await expect(practice.getByLabel("Выберите практику")).toHaveValue("video");
 const next=practice.getByRole("button",{name:"Перейти к самопроверке"});await expect(next).toBeDisabled();
 await practice.getByLabel("Ваша самостоятельная попытка").fill("Тестовый сценарий условного ролика: три кадра, один персонаж, последовательное движение.");
 await next.click();await expect(practice.getByRole("status")).toContainText("0 из 3");
 for(const box of await practice.getByRole("checkbox").all())await box.check();
 await expect(practice.getByRole("status")).toContainText("3 из 3");await expect(practice.getByRole("link",{name:/Изучить программу: Видео и анимация/})).toBeVisible();
 await practice.getByLabel("Ваша самостоятельная попытка").fill("Новая попытка");await expect(practice.getByRole("checkbox")).toHaveCount(0);
 await page.reload();await expect(practice.getByLabel("Ваша самостоятельная попытка")).toHaveValue("");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});


test("commercial event pilot respects consent, allowlists fields and does not send the new schema",async({page})=>{
 const legacy:any[]=[];
 await page.route("**/functions/v1/multum-funnel",async route=>{if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}legacy.push(route.request().postDataJSON());await route.fulfill({status:200,headers:{"access-control-allow-origin":"*"},body:"{}"});});
 await page.addInitScript(()=>{const w=window as any;w.qaCommercial=[];window.addEventListener("multum:commercial-event",e=>w.qaCommercial.push((e as CustomEvent).detail));});
 await page.goto("/courses/programs/basis/");await expect(page.getByRole("button",{name:"Добавить в корзину: BASIC"})).toBeEnabled();expect(await page.evaluate(()=> (window as any).qaCommercial)).toEqual([]);
 await page.getByRole("button",{name:"Настройки аналитики"}).click();await page.getByRole("button",{name:"Разрешить",exact:true}).click();
 await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();
 const events=await page.evaluate(()=> (window as any).qaCommercial);expect(events.map((e:any)=>e.event_name)).toEqual(["page_view","view_item","add_to_cart"]);
 expect(events[2].product_id).toBe("basis");expect(events[2].properties).toEqual({mode:"regular"});expect(events[2].schema_version).toBe(1);expect(events[2].event_id).toMatch(/^[a-f0-9-]{36}$/);expect(new Set(events.map((e:any)=>e.event_id)).size).toBe(3);expect(new Set(events.map((e:any)=>e.session_id)).size).toBe(1);
 expect(events.every((e:any)=>e.campaign_id===null&&e.source==="website")).toBeTruthy();
 await expect.poll(()=>legacy.length).toBeGreaterThan(0);expect(legacy.every(e=>Object.keys(e).join(",")==="event")).toBeTruthy();
 await page.getByRole("button",{name:"Настройки аналитики"}).click();await page.getByRole("button",{name:"Не разрешать",exact:true}).click();expect(await page.evaluate(()=>sessionStorage.getItem("multum_commercial_session_v1"))).toBeNull();
});


test("preview host disables real order forms, login and analytics transport",async({page})=>{
 const host="https://qa-09.fuks19200.workers.dev";let outbound=0;
 await page.route("**/functions/v1/**",r=>{outbound++;return r.abort();});
 await page.route("**/auth/v1/**",r=>{outbound++;return r.abort();});
 await page.route(host+"/**",async r=>{const u=new URL(r.request().url());const response=await r.fetch({url:"http://127.0.0.1:4173"+u.pathname+u.search,maxRedirects:0});await r.fulfill({response});});
 await page.addInitScript(()=>localStorage.setItem("multum_metrics_consent_v1","yes"));
 await page.goto(host+"/courses/programs/basis/");await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});await cart.getByRole("button",{name:"Оформить заявку на обучение"}).click();
 await expect(cart.getByRole("complementary",{name:"Ограничения тестовой версии"})).toBeVisible();await expect(cart.getByLabel("Ваше имя (обязательно)")).toBeDisabled();await expect(cart.getByRole("button",{name:"Отправить заявку на обучение"})).toBeDisabled();
 await page.goto(host+"/services/project/");await page.getByRole("button",{name:/Передать проект менеджеру/}).click();const order=page.getByRole("dialog",{name:"Запрос на услугу"});await expect(order.getByLabel("Ваше имя")).toBeDisabled();await expect(order.getByRole("button",{name:"Отправить заявку",exact:true})).toBeDisabled();
 await page.goto(host+"/account/");await expect(page.getByLabel("Email")).toBeDisabled();await expect(page.getByLabel("Пароль",{exact:true})).toBeDisabled();await expect(page.getByRole("button",{name:"Войти",exact:true})).toBeDisabled();await expect(page.getByRole("complementary",{name:"Ограничения тестовой версии"})).toBeVisible();
 expect(outbound).toBe(0);
});


test("account status reserves its space before hydration and never exposes preview credential inputs",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/account/");
 const slot=page.getByRole("complementary",{name:"Состояние авторизации"});await expect(slot).toBeVisible();
 const initial=await slot.boundingBox();expect(initial?.height).toBeGreaterThan(40);
 await expect(page.getByRole("button",{name:"Показать пароль"})).toBeVisible();
 await expect(slot).toHaveCSS("display","grid");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});


test("AI Lab direction indices remain single-line at narrow mobile widths",async({page})=>{
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:844});await page.goto("/lab/");
  const group=page.getByRole("group",{name:"Направления ИИ"});
  const numbers=group.locator("button strong");await expect(numbers).toHaveCount(5);
  for(const number of await numbers.all()){
   expect(await number.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return r.getClientRects().length;})).toBe(1);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});


test("project form control boundaries meet non-text contrast and search shortcut restores focus",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/services/project/");
 const field=page.locator("main input:not([type=hidden]):visible, main select:visible, main textarea:visible").first();
 await expect(field).toBeVisible();
 const ratio=await field.evaluate(el=>{
  const style=getComputedStyle(el);const lum=(color:string)=>{const a=color.match(/\d+(?:\.\d+)?/g)!.slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*a[0]+.7152*a[1]+.0722*a[2];};
  const a=lum(style.borderTopColor),b=lum(style.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 });
 expect(ratio).toBeGreaterThanOrEqual(3);
 await field.focus();await page.keyboard.press("Control+k");const search=page.getByRole("dialog",{name:"Поиск по сайту"});await expect(search).toBeVisible();await expect(search.getByRole("searchbox")).toBeFocused();
 await page.keyboard.press("Escape");await expect(search).not.toBeVisible();await expect(field).toBeFocused();
 await page.getByRole("button",{name:/Передать проект менеджеру/}).click();const order=page.getByRole("dialog",{name:"Запрос на услугу"});await expect(order).toBeVisible();await page.keyboard.press("Control+k");await expect(search).not.toBeVisible();await expect(order).toBeVisible();
});


test("malformed success response cannot produce a receipt and retry keeps the original request id",async({page})=>{
 const requests:any[]=[];
 await page.route("**/functions/v1/submit-order",async route=>{
  if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}
  requests.push(route.request().postDataJSON());
  const body=requests.length===1?{ok:true,number:{invalid:true}}:requests.length===2?{ok:"true",number:123}:{ok:true,number:123};
  await route.fulfill({status:200,headers:{"access-control-allow-origin":"*"},contentType:"application/json",body:JSON.stringify(body)});
 });
 await page.goto("/courses/programs/basis/");await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});await cart.getByRole("button",{name:"Оформить заявку на обучение"}).click();
 await cart.getByLabel("Ваше имя (обязательно)").fill("QA Test");await cart.getByLabel("Телефон или Telegram (обязательно)").fill("@test_only");await cart.getByRole("checkbox").check();
 await cart.getByRole("button",{name:"Отправить заявку на обучение"}).click();await expect(cart.getByRole("alert")).toBeVisible();await expect(cart.getByRole("button",{name:"Скачать подтверждение заявки"})).toHaveCount(0);
 await cart.getByRole("button",{name:"Повторить отправку"}).click();await expect.poll(()=>requests.length).toBe(2);await expect(cart.getByRole("alert")).toBeVisible();await expect(cart.getByRole("button",{name:"Скачать подтверждение заявки"})).toHaveCount(0);
 await cart.getByRole("button",{name:"Повторить отправку"}).click();await expect(cart.getByRole("status")).toContainText("123");expect(requests).toHaveLength(3);expect(requests[0]).toEqual(requests[1]);expect(requests[1]).toEqual(requests[2]);
});


test("order rate limit remains recoverable and stored attribution is filtered again before transmission",async({page})=>{
 const requests:any[]=[];
 await page.addInitScript(()=>localStorage.setItem("multum_order_attribution_consent_v1","yes"));
 await page.route("**/functions/v1/submit-order",async route=>{
  if(route.request().method()==="OPTIONS"){await route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});return;}
  requests.push(route.request().postDataJSON());
  await route.fulfill({status:requests.length===1?429:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify(requests.length===1?{error:"Слишком много заявок. Попробуйте позже."}:{ok:true,number:321})});
 });
 await page.goto("/courses/programs/basis/");await page.getByRole("button",{name:"Добавить в корзину: BASIC"}).click();await page.getByRole("button",{name:"Корзина, курсов: 1"}).click();
 const cart=page.getByRole("dialog",{name:"Корзина"});await cart.getByRole("button",{name:"Оформить заявку на обучение"}).click();
 await cart.getByLabel("Ваше имя (обязательно)").fill("QA Test");await cart.getByLabel("Телефон или Telegram (обязательно)").fill("@test_only");await cart.getByRole("checkbox").check();
 await page.evaluate(()=>sessionStorage.setItem("multum_order_attribution_session_v1",JSON.stringify({utm_source:"Telegram",utm_campaign:"ok-123",utm_term:"invalid@example.invalid",landing:"/courses/",contact:"synthetic@example.invalid",unexpected:{nested:true},consent:false})));
 await cart.getByRole("button",{name:"Отправить заявку на обучение"}).click();await expect(cart.getByRole("alert")).toContainText("Слишком много заявок");await expect(cart.getByRole("button",{name:"Скачать подтверждение заявки"})).toHaveCount(0);
 await cart.getByRole("button",{name:"Повторить отправку"}).click();await expect(cart.getByRole("status")).toContainText("321");expect(requests).toHaveLength(2);expect(requests[0]).toEqual(requests[1]);expect(requests[0].attribution).toEqual({utm_source:"telegram",utm_campaign:"ok-123",landing:"/courses/",consent:true});
});


test("lazy editorial photography loads on actual scroll at mobile and desktop widths",async({page},info)=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});
  for(const [path,alt] of [["/","Рекламный AI-визуал: чёрные наушники в оранжевом свете"],["/services/","Пример визуальной работы MULTUM AI"]]){
   await page.goto(path);
   const img=page.getByRole("img",{name:alt,exact:true});
   await expect(img).toHaveAttribute("loading","lazy");
   await img.scrollIntoViewIfNeeded();
   await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBeTruthy();
   await img.screenshot({path:info.outputPath("lazy-"+width+(path==="/"?"-home":"-services")+".png")});
  }
 }
});


test("services hero restores existing brand portrait and gives headline room",async({page},info)=>{
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});await page.goto("/services/");
  const heading=page.getByRole("heading",{name:"Создаём будущее вашего бизнеса с помощью AI.",exact:true});
  const image=page.getByRole("img",{name:"Две девушки на фирменном визуале MULTUM AI",exact:true});
  await expect(heading).toBeVisible();await expect(image).toBeVisible();
  await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBeTruthy();
  const h=await heading.boundingBox(),im=await image.boundingBox();expect(h&&im).toBeTruthy();
  if(width===390)expect(h!.y+h!.height).toBeLessThan(im!.y);else expect(h!.width).toBeGreaterThan(im!.width);
  await expect(page.getByRole("button",{name:"Обсудить проект",exact:true}).first()).toBeVisible();
  await page.screenshot({path:info.outputPath("services-hero-"+width+".png")});
 }
});
