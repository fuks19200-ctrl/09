import {test,expect,type Page} from "@playwright/test";

// These tests intercept every request. No real Auth, purchase, or mail operations.
const ID_A="00000000-0000-4000-8000-000000000001",ID_B="00000000-0000-4000-8000-000000000002";
const emailA="alpha@example.invalid",emailB="beta@example.invalid",password="Synthetic-QA-123!";
const cors={"access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, PUT, OPTIONS","access-control-allow-headers":"*","access-control-expose-headers":"*"};
function syntheticUser(email:string){return {id:email===emailA?ID_A:ID_B,aud:"authenticated",role:"authenticated",email,email_confirmed_at:"2026-01-01T00:00:00Z",created_at:"2026-01-01T00:00:00Z",app_metadata:{provider:"email",providers:["email"]},user_metadata:{multum_profile:{firstName:email===emailA?"Alpha":"Beta",lastName:"QA"}},identities:[]};}
function session(email:string){const user=syntheticUser(email),exp=Math.floor(Date.now()/1000)+3600;const enc=(x:unknown)=>Buffer.from(JSON.stringify(x)).toString("base64url");return {access_token:enc({alg:"HS256",typ:"JWT"})+"."+enc({sub:user.id,aud:"authenticated",role:"authenticated",exp,iat:exp-3600})+".synthetic",refresh_token:"synthetic-refresh-"+user.id,token_type:"bearer",expires_in:3600,expires_at:exp,user};}
async function mockAuth(page:Page,opts:{autoConfirm?:boolean}={}){
 const calls:{path:string;method:string;body:any;query:string}[]=[];
 let current=emailA,loginCount=0;
 await page.route("**/*",route=>new URL(route.request().url()).hostname==="127.0.0.1"?route.continue():route.abort());
 await page.route("**/auth/v1/**",async route=>{
  const req=route.request(),u=new URL(req.url()),path=u.pathname.split("/auth/v1/")[1],method=req.method();
  if(method==="OPTIONS")return route.fulfill({status:204,headers:cors});
  const body=req.postData()?req.postDataJSON():null;calls.push({path,method,body,query:u.search});
  const reply=(data:unknown,status=200)=>route.fulfill({status,headers:cors,contentType:"application/json",body:JSON.stringify(data)});
  if(path==="settings")return reply({mailer_autoconfirm:opts.autoConfirm!==false,disable_signup:false,external:{email:true}});
  if(path==="token"){loginCount++;if(body?.password==="wrong")return reply({code:"invalid_credentials",msg:"Invalid login credentials"},400);current=body?.email||current;return reply(session(current));}
  if(path==="signup"){current=body.email;return reply(session(current));}
  if(path==="recover")return reply({});
  if(path==="user"){return reply(syntheticUser(current));}
  if(path==="logout")return route.fulfill({status:204,headers:cors});
  return reply({msg:"Unexpected isolated request"},400);
 });
 await page.route("**/rest/v1/shop_purchases**",async route=>{
  const req=route.request(),u=new URL(req.url());if(req.method()==="OPTIONS")return route.fulfill({status:204,headers:cors});
  const owner=u.searchParams.get("user_id");calls.push({path:"purchases",method:req.method(),body:null,query:u.search});
  const purchase=owner==="eq."+ID_A?[{id:"synthetic-a",product_id:"basis",product_name:"QA Alpha purchase",description:"Synthetic only",amount:7900,purchased_at:"2026-01-01T00:00:00Z"}]:[];
  return route.fulfill({status:200,headers:cors,contentType:"application/json",body:JSON.stringify(purchase)});
 });
 return {calls,getLoginCount:()=>loginCount};
}
async function login(page:Page,email:string,pass:string){await page.getByLabel("Email").fill(email);await page.getByLabel("Пароль",{exact:true}).fill(pass);await page.getByRole("button",{name:"Войти",exact:true}).click();}
async function questionnaire(page:Page){await page.getByRole("button",{name:"Регистрация",exact:true}).click();for(let i=0;i<11;i++){if([0,1,6,8].includes(i))await page.getByRole("textbox").fill(i<2?"QA":"Дизайн");else if(i===2)await page.getByRole("spinbutton").fill("24");else await page.locator('main button[aria-pressed="false"]').first().click();await page.getByRole("button",{name:i===10?"Готово":"Далее",exact:true}).click();}await expect(page.getByRole("heading",{name:"Создайте аккаунт"})).toBeVisible();}
test("isolated login failure, successful session, purchases, reload, logout and second account",async({page})=>{
 const mock=await mockAuth(page);await page.goto("/account/");await login(page,emailA,"wrong");await expect(page.getByRole("status").filter({hasText:"Не удалось войти"})).toBeVisible();await login(page,emailA,password);await expect(page.getByRole("heading",{name:"Alpha QA"})).toBeVisible();
 await page.getByRole("button",{name:"Мои покупки"}).click();await expect(page.getByText("QA Alpha purchase")).toBeVisible();expect(mock.calls.some(x=>x.path==="purchases"&&new URLSearchParams(x.query).get("user_id")==="eq."+ID_A)).toBeTruthy();
 await page.reload();await expect(page.getByRole("heading",{name:"Alpha QA"})).toBeVisible();await page.getByRole("button",{name:"Выйти из аккаунта"}).click();await expect(page.getByRole("heading",{name:"Вход",exact:true})).toBeVisible();await expect(page.getByLabel("Email")).toHaveValue("");
 await login(page,emailB,password);await expect(page.getByRole("heading",{name:"Beta QA"})).toBeVisible();await page.getByRole("button",{name:"Мои покупки"}).click();await expect(page.getByText("Подтверждённых покупок пока нет.")).toBeVisible();await expect(page.getByText("QA Alpha purchase")).toHaveCount(0);expect(mock.calls.some(x=>x.path==="purchases"&&new URLSearchParams(x.query).get("user_id")==="eq."+ID_B)).toBeTruthy();
});
test("isolated signup sends questionnaire only after server confirms password-only registration",async({page})=>{
 const mock=await mockAuth(page);await page.goto("/account/");await questionnaire(page);await page.getByLabel("Email").fill(emailA);await page.getByLabel("Пароль",{exact:true}).fill(password);await page.getByRole("button",{name:"Зарегистрироваться",exact:true}).click();await expect(page.getByRole("heading",{name:"Alpha QA"})).toBeVisible();const signup=mock.calls.find(x=>x.path==="signup");expect(signup?.body?.data?.multum_profile?.firstName).toBe("QA");expect(signup?.body?.data?.multum_profile?.age).toBe("24");expect(signup?.body?.data?.multum_profile?.password).toBeUndefined();expect(mock.calls.findIndex(x=>x.path==="settings")).toBeLessThan(mock.calls.findIndex(x=>x.path==="signup"));
});
test("isolated disabled autoconfirm prevents signup; password recovery uses generic confirmation",async({page})=>{
 const mock=await mockAuth(page,{autoConfirm:false});await page.goto("/account/");await questionnaire(page);await page.getByLabel("Email").fill(emailA);await page.getByLabel("Пароль",{exact:true}).fill(password);await page.getByRole("button",{name:"Зарегистрироваться",exact:true}).click();await expect(page.getByRole("status").filter({hasText:"Регистрация без подтверждения почты пока не включена"})).toBeVisible();expect(mock.calls.some(x=>x.path==="signup")).toBeFalsy();
 await page.goto("/account/");await page.getByRole("button",{name:"Забыли пароль?"}).click();await page.getByLabel("Email").fill(emailA);await page.getByRole("button",{name:"Отправить ссылку"}).click();await expect(page.getByRole("status").filter({hasText:"Если аккаунт существует"})).toBeVisible();expect(mock.calls.some(x=>x.path==="recover"&&x.body?.email===emailA)).toBeTruthy();
});
