"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type FormEvent } from "react";
import {usePathname} from "next/navigation";
import styles from "./EditorialAccount.module.css";
import type { SupabaseClient, User } from "@supabase/supabase-js";
// Auth is loaded on demand; public pages without a session do not load the Supabase client.
import { questions, sanitizeAnswers, recommendations, answerText, optionLabel, type Answers } from "../data/account-questions";
import { useCart } from "./CourseCart";
import AccountShortlist from "./AccountShortlist";
import {contact} from "../data/courses";
import {backendAllowed,useBackendAllowed} from "../data/backend-policy";
import { courses, programs, creativeBundle, customCoursePrice, parseCoursePrice, customProgramMin } from "../data/courses";

type Screen="login"|"forgot"|"reset"|"questions"|"signup"|"confirm"|"account"|"preview";
type Purchase={id:string; product_id:string; product_name:string; description:string; amount:number; purchased_at:string};
const AccountContext=createContext<{open:()=>void;user:User|null;panel?:ReactNode}>({open:()=>{},user:null});
const draftKey="multum-onboarding-draft-v1";
const money=(v:number)=>new Intl.NumberFormat("ru-RU").format(v)+" ₽";
const catalogue=[...programs,...courses,{...creativeBundle,description:"Создание контента, Дизайн и брендинг и Видео и анимация"}];
function CartSummary({close}:{close:()=>void}) {
  const cart=useCart();
  return <div className={styles["account-basket"]}>
    {(["regular","custom"] as const).map(mode=>{
      const ids=mode==="regular"?cart.regularIds:cart.customIds;
      const items=catalogue.filter(x=>ids.includes(x.theme));
      if(!items.length)return null;
      const total=items.reduce((s,x)=>s+(mode==="custom"?customCoursePrice(parseCoursePrice(x.price)):parseCoursePrice(x.price)),0);
      return <div key={mode} className={styles["account-basket-group"]}><h4>{mode==="custom"?"Своя программа":"Обычная покупка"}</h4>
        {items.map(x=><div className={styles["account-line"]} key={x.theme}><div><strong>{x.name}</strong><p>{x.description}</p></div><span>{money(mode==="custom"?customCoursePrice(parseCoursePrice(x.price)):parseCoursePrice(x.price))}</span></div>)}
        <div className={styles["account-line"]}><strong>{mode==="custom"&&ids.length<customProgramMin?"Предварительно":"Итого"}</strong><strong>{money(total)}</strong></div>
        {mode==="custom"&&ids.length<customProgramMin&&<p className={styles["account-muted"]}>Для оформления выберите ещё {customProgramMin-ids.length} курс(а).</p>}
      </div>;
    })}
    {!cart.regularIds.length&&!cart.customIds.length&&<p className={styles["account-muted"]}>Корзина пока пуста.</p>}
    <button className={styles["account-secondary"]} type="button" onClick={()=>{close();cart.open();}}>Открыть корзину</button>
    <a className={styles["account-link"]} href="/courses/">Все направления</a>
  </div>;
}
export function AccountProvider({children}:{children:ReactNode}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const pathname=usePathname();
  const standalone=pathname?.replace(/\/$/,"")==="/account";
  const [client,setClient]=useState<SupabaseClient|null>(null);
  const allowed=useBackendAllowed();
  const [authState,setAuthState]=useState<"loading"|"ready"|"unavailable">("loading");
  const [user,setUser]=useState<User|null>(null);
  const [screen,setScreen]=useState<Screen>("login");
  const [accountTab,setAccountTab]=useState<"profile"|"recommendations"|"purchases"|"basket"|"saved">("profile");
  const accountBody=useRef<HTMLDivElement>(null);
  const [answers,setAnswers]=useState<Answers>({});
  const [step,setStep]=useState(0);
  const [hydrated,setHydrated]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [passwordVisible,setPasswordVisible]=useState(false);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const authBusy=useRef(false);
  const [editing,setEditing]=useState(false);
  const [purchases,setPurchases]=useState<Purchase[]>([]);
  const [purchaseStatus,setPurchaseStatus]=useState<"loading"|"ready"|"error">("loading");
  const [purchaseOwner,setPurchaseOwner]=useState<string|null>(null);
  const activeUserId=useRef<string|null>(null);
  const recoveryPending=useRef(false);
  const show=()=>{if(dialog.current&&!dialog.current.open)dialog.current.showModal();};
  const close=()=>{dialog.current?.close();setPassword("");};
  function change(next:Screen){setNotice("");setPassword("");setPasswordVisible(false);setScreen(next);}
  useEffect(()=>{
    try {const draft=JSON.parse(backendAllowed()?sessionStorage.getItem(draftKey)||"{}":"{}");setAnswers(sanitizeAnswers(draft.answers));setStep(Math.max(0,Math.min(questions.length-1,Number(draft.step)||0)));}catch{}
    setHydrated(true);
    let active=true,loading=false,unsubscribe:(()=>void)|undefined;
    const initialize=async()=>{
      if(!active||loading)return;if(!backendAllowed()){setAuthState("unavailable");return;}loading=true;setAuthState("loading");
      try{
        const {createAccountClient}=await import("../data/account-client");
        if(!active)return;
        const auth=createAccountClient();setClient(auth);if(!auth){setAuthState("unavailable");return;}setAuthState("ready");
        const {data:{subscription}}=auth.auth.onAuthStateChange((event,session)=>{
          if(!active)return;
          const nextId=session?.user.id||null;
          const changed=activeUserId.current!==nextId;activeUserId.current=nextId;
          if(changed){setPurchases([]);setPurchaseOwner(null);setPurchaseStatus("loading");setAccountTab("profile");}
          setUser(session?.user||null);
          if(event==="PASSWORD_RECOVERY"){recoveryPending.current=true;setPassword("");setPasswordVisible(false);setNotice("");setScreen("reset");show();}
          else if(!recoveryPending.current&&session?.user&&standalone&&(event==="INITIAL_SESSION"||(event==="SIGNED_IN"&&changed))){setScreen("account");}
          else if(event==="SIGNED_OUT"){recoveryPending.current=false;setScreen("login");setPurchases([]);setPurchaseOwner(null);setAnswers({});setStep(0);setEmail("");setPassword("");setPasswordVisible(false);setNotice("");setAccountTab("profile");try{sessionStorage.removeItem(draftKey);}catch{}}
        });
        unsubscribe=()=>subscription.unsubscribe();
      }catch{loading=false;if(active)setAuthState("unavailable");}
    };
    // Preserve session restoration and recovery links. Storage denial is handled conservatively.
    let needsAuth=standalone||/access_token|refresh_token|type=recovery|error=/.test(window.location.hash)||/([?&])(code|token_hash|error|error_code)=/.test(window.location.search);
    try{needsAuth=needsAuth||!!localStorage.getItem("multum-shop-auth-v1");}catch{needsAuth=true;}
    if(needsAuth)void initialize();
    const storage=(e:StorageEvent)=>{if(e.key==="multum-shop-auth-v1"&&e.newValue)void initialize();};
    window.addEventListener("storage",storage);
    return()=>{active=false;unsubscribe?.();window.removeEventListener("storage",storage);};
  },[standalone]);
  useEffect(()=>{
    if(!hydrated||user||!backendAllowed())return;
    try{sessionStorage.setItem(draftKey,JSON.stringify({answers,step}));}catch{}
  },[answers,step,hydrated,user]);
  useEffect(()=>{
    if(!user||!client){setPurchases([]);setPurchaseOwner(null);return;}
    let active=true;
    const owner=user.id;setPurchases([]);setPurchaseOwner(owner);setPurchaseStatus("loading");
    client.from("shop_purchases").select("id,product_id,product_name,description,amount,purchased_at").eq("user_id",user.id).order("purchased_at",{ascending:false}).then(({data,error})=>{
      if(active){setPurchases(error?[]:(data||[]) as Purchase[]);setPurchaseStatus(error?"error":"ready");}
    });
    return ()=>{active=false;};
  },[client,user?.id]);
  const profile=sanitizeAnswers(user?.user_metadata?.multum_profile);
  const current=questions[step];
  const value=answers[current.key];
  function open(){if(standalone){setAccountTab("profile");change(user?"account":"login");return;}window.location.href="/account/";}
  function begin(edit=false){setEditing(edit);if(edit){setAnswers(profile);setStep(0);}change("questions");}
  function update(v:string|string[]){setAnswers(prev=>({...prev,[current.key]:v}));}
  async function advance(){
    const next={...answers};
    if(!(Array.isArray(value)?value.length:typeof value==="string"&&value.trim())){setNotice("Ответьте на вопрос, чтобы продолжить.");return;}
    if(current.kind==="number"&&typeof value==="string"&&value!==""&&(!/^\d{1,3}$/.test(value)||Number(value)<1||Number(value)>120)){setNotice("Укажите возраст от 1 до 120.");return;}
    setAnswers(next);setNotice("");
    if(step<questions.length-1){setStep(step+1);return;}
    const incomplete=questions.findIndex(q=>{const v=sanitizeAnswers(next)[q.key];return !(Array.isArray(v)?v.length:typeof v==="string"&&v.trim());});
    if(incomplete>=0){setStep(incomplete);setNotice("Заполните все вопросы анкеты.");return;}
    if(editing&&client&&user){
      setBusy(true);
      try{const {data,error}=await client.auth.updateUser({data:{multum_profile:sanitizeAnswers(next)}});if(error)throw error;setUser(data.user);change("account");}catch{setNotice("Не удалось сохранить профиль. Повторите попытку.");}finally{setBusy(false);}
    }else change("signup");
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(authBusy.current)return;setNotice("");
    if(!backendAllowed()||!client){setNotice("Авторизация пока не подключена. Можно заполнить анкету и посмотреть рекомендации.");return;}
    authBusy.current=true;setBusy(true);
    try{
      const redirect=window.location.origin+"/";
      if(screen==="login"){
        const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;
        setUser(data.user);setAnswers({});setStep(0);try{sessionStorage.removeItem(draftKey);}catch{}change("account");
      }else if(screen==="forgot"){
        const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:redirect});if(error)throw error;
        setNotice("Если аккаунт существует, письмо со ссылкой для восстановления отправлено.");
      }else if(screen==="reset"){
        const {data,error}=await client.auth.updateUser({password});if(error)throw error;
        recoveryPending.current=false;setUser(data.user);change("account");
      }else if(screen==="signup"){
        const clean=sanitizeAnswers(answers);
        const incomplete=questions.findIndex(q=>{const v=clean[q.key];return !(Array.isArray(v)?v.length:typeof v==="string"&&v.trim());});
        if(incomplete>=0){setStep(incomplete);change("questions");setNotice("Заполните все вопросы анкеты.");return;}
        const {canSignUpWithoutConfirmation}=await import("../data/account-client");
        if (!(await canSignUpWithoutConfirmation())) {
          setNotice("Регистрация без подтверждения почты пока не включена. Попробуйте позднее.");
          return;
        }
        const {data,error}=await client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:redirect,data:{multum_profile:sanitizeAnswers(answers)}}});
        if(error)throw error;
        if(data.session){setUser(data.user);setAnswers({});setStep(0);change("account");try{sessionStorage.removeItem(draftKey);}catch{}}
        else {setNotice("Не удалось автоматически войти. Обратитесь в поддержку.");}
      }
    }catch{setNotice(screen==="login"?"Не удалось войти. Проверьте почту и пароль.": "Не удалось выполнить действие. Проверьте данные или повторите позже.");}
    finally{authBusy.current=false;setBusy(false);}
  }
  async function signOut(){if(!client||authBusy.current)return;authBusy.current=true;setBusy(true);try{const {error}=await client.auth.signOut();if(error)throw error;recoveryPending.current=false;setUser(null);setAnswers({});setStep(0);setPurchases([]);setPurchaseOwner(null);setAccountTab("profile");setEmail("");try{sessionStorage.removeItem(draftKey);}catch{}change("login");}catch{setNotice("Не удалось выйти. Повторите попытку.");}finally{authBusy.current=false;setBusy(false);}}
  useEffect(()=>{if(accountBody.current)accountBody.current.scrollTop=0;},[screen,accountTab]);
  const isQuestion=screen==="questions";
  const isProfile=screen==="account"||screen==="preview";
  const displayProfile=screen==="preview"?sanitizeAnswers(answers):profile;
  const recs=recommendations(displayProfile);
  const name=[answerText(displayProfile,"firstName"),answerText(displayProfile,"lastName")].filter(Boolean).join(" ");
  const AccountHeading=standalone?"h1":"h2";
  const panel=(      <div className={styles["account-panel"]} data-profile={isProfile?"true":"false"}>
        <div className={styles["account-header"]}><span className={styles["account-wordmark"]}>MULTUM <em>AI</em></span>{!standalone&&<button type="button" onClick={close} className={styles["account-close"]} aria-label="Закрыть">×</button>}</div>
        <div className={styles["account-body"]} ref={accountBody}>
        {!user&&<aside className={styles.authStatusSlot} aria-label={hydrated&&!allowed?"Ограничения тестовой версии":"Состояние авторизации"} data-restricted={hydrated&&!allowed}><p aria-hidden="true" className={styles.authStatusMeasure}>Тестовая версия: вход и регистрация отключены. Используйте вымышленные данные. Написать менеджеру MULTUM.</p><p aria-live="polite">{!hydrated?"Проверяем доступ к аккаунту…":!allowed?<>Тестовая версия: вход и регистрация отключены. Используйте вымышленные данные. <a href={contact} target="_blank" rel="noopener noreferrer">Написать менеджеру MULTUM.</a></>:authState==="unavailable"?"Авторизация недоступна. Можно пройти демонстрационную анкету.":authState==="ready"?"Войдите или создайте аккаунт.":"Проверяем доступ к аккаунту…"}</p></aside>}
        {isQuestion?<><div className={styles["account-step"]}><span>{editing?"Редактирование профиля":"Анкета для подбора обучения"}</span><span>{step+1} / {questions.length}</span></div><progress aria-label="Прогресс анкеты" max={questions.length} value={step+1}/><AccountHeading id="account-title" data-attention="V1">{current.title}</AccountHeading>
          {current.hint&&<p className={styles["account-muted"]}>{current.hint}</p>}{current.kind==="multiple"&&<p className={styles.questionHelp}>Можно выбрать несколько вариантов.</p>}
          {current.kind==="choice"||current.kind==="multiple"?<div className={styles["account-choices"]} role="group" aria-labelledby="account-title">{current.options?.map(option=>{
            const selected=Array.isArray(value)?value.includes(option):value===option;
            return <button key={option} type="button" aria-pressed={selected} onClick={()=>update(current.kind==="multiple"?(Array.isArray(value)?selected?value.filter(x=>x!==option):[...value,option]:[option]):option)}>{optionLabel(option)}<span aria-hidden="true">{selected?"✓":""}</span></button>;
          })}</div>:<label className={styles["account-field"]}><span>{current.kind==="number"?"Возраст":"Ваш ответ"}</span><input key={current.key} type={current.kind==="number"?"number":"text"} min={current.kind==="number"?1:undefined} max={current.kind==="number"?120:undefined} maxLength={current.key==="firstName"||current.key==="lastName"?80:500} value={typeof value==="string"?value:""} onChange={e=>update(e.target.value)} placeholder={current.hint||"Введите ответ"}/></label>}
          <div className={styles["account-controls"]}><button type="button" className={styles["account-secondary"]} disabled={busy} onClick={()=>step>0?(setStep(step-1),setNotice("")):change(editing?"account":"login")}>Назад</button><button type="button" data-attention="V2" className={styles["account-primary"]} disabled={busy||!(Array.isArray(value)?value.length:typeof value==="string"&&value.trim())} onClick={()=>void advance()}>{step===questions.length-1?"Готово":"Далее"}</button></div>
        </>:isProfile?<><p className={styles["account-eyebrow"]}>{screen==="preview"?"Предпросмотр анкеты":"Личный кабинет"}</p><AccountHeading id="account-title" data-attention="V1">{name||"Ваш профиль"}</AccountHeading>{screen==="preview"?<p className={styles["account-muted"]}>Это предварительный профиль, аккаунт ещё не создан.</p>:<p className={styles["account-muted"]}>{user?.email}</p>}
          {screen==="account"&&<nav data-attention="V4" className={styles["account-profile-tabs"]} aria-label="Разделы личного кабинета">
            {([{id:"profile",label:"Профиль"},{id:"recommendations",label:"Рекомендации"},{id:"purchases",label:"Мои покупки"},{id:"saved",label:"Избранное"},{id:"basket",label:"Корзина"}] as const).map(tab=><button key={tab.id} type="button" aria-pressed={accountTab===tab.id} onClick={()=>setAccountTab(tab.id)}>{tab.label}</button>)}
          </nav>}
          {(screen==="preview"||accountTab==="profile")&&<div className={styles["account-profile-content"]}>
          <div className={styles["account-profile-grid"]}>{[["Уровень","level"],["Сфера","work"],["Цель","goal"],["Желаемый доход","income"],["Интересы","interests"],["Что мешает","barrier"]].map(([label,key])=>answerText(displayProfile,key)?<div key={key}><small>{label}</small><p>{answerText(displayProfile,key)}</p></div>:null)}</div>
          <button type="button" className={styles["account-secondary"]} onClick={()=>{if(screen==="preview"){setStep(0);change("questions");}else begin(true);}}>Изменить ответы</button>
          {screen==="account"&&<button className={styles["account-signout"]+" "+styles["account-link"]} type="button" disabled={busy} onClick={()=>void signOut()}>Выйти из аккаунта</button>}
          </div>}
          {(screen==="preview"||accountTab==="recommendations")&&<section className={styles["account-section"]}><h3>Рекомендуем вам</h3><p className={styles["account-muted"]}>Подбор по вашим интересам, уровню и задачам. Доход не гарантируется.</p>
            {recs.map(r=><a className={styles["account-recommendation"]} key={r.id} href={r.href}><div><strong>{r.name}</strong><p>{r.reason}</p></div><span>{r.price} →</span></a>)}
          </section>}
          {screen==="account"&&accountTab==="purchases"&&<section className={styles["account-section"]}><h3>Купленные продукты</h3>{!user||purchaseOwner!==user.id||purchaseStatus==="loading"?<p>Загрузка…</p>:purchaseStatus==="error"?<p className={styles["account-muted"]}>Не удалось загрузить покупки.</p>:!purchases.length?<div className={styles.emptyState}><p>Подтверждённых покупок пока нет.</p><a className={styles["account-link"]} href="/courses/">Посмотреть программы обучения</a></div>:purchases.map(p=><div className={styles["account-line"]} key={p.id}><div><strong>{p.product_name}</strong><p>{p.description}</p></div><span>{money(p.amount)}</span></div>)}</section>}
          {screen==="account"&&accountTab==="saved"&&<AccountShortlist/>}
          {screen==="account"&&accountTab==="basket"&&<section className={styles["account-section"]}><h3>В корзине</h3><p className={styles["account-muted"]}>Выбранные курсы в этом браузере.</p><CartSummary close={close}/></section>}
          {screen==="preview"&&<button data-attention="V2" className={styles["account-primary"]} type="button" onClick={()=>change("signup")}>Продолжить регистрацию</button>}
        </>:screen==="confirm"?<><AccountHeading id="account-title" data-attention="V1">Подтвердите почту</AccountHeading><p>Откройте письмо со ссылкой для подтверждения. После этого войдите в кабинет.</p><button type="button" data-attention="V2" className={styles["account-primary"]} onClick={()=>change("login")}>Ко входу</button></>:<>
          <p className={styles["account-eyebrow"]}>{screen==="signup"?"Завершение регистрации":"Личный кабинет"}</p><AccountHeading id="account-title" data-attention="V1">{screen==="forgot"?"Восстановление пароля":screen==="reset"?"Новый пароль":screen==="signup"?"Создайте аккаунт":"Вход"}</AccountHeading>
          {screen==="login"&&<p className={styles.questionHelp}>Ваши рекомендации, выбранные курсы и подтверждённые покупки — в одном кабинете.</p>}
          {screen==="forgot"&&<p className={styles.questionHelp}>Укажите адрес электронной почты, с которым создавали аккаунт.</p>}
          <form method="post" className={styles["account-form"]} onSubmit={submit} aria-busy={busy}>
            {screen!=="reset"&&<label className={styles["account-field"]}><span>Email</span><input disabled={!allowed||busy} type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>}
            {screen!=="forgot"&&<div className={styles["account-field"]}><label htmlFor="account-password"><span>{screen==="reset"?"Новый пароль":"Пароль"}</span></label><div className={styles.passwordField}><input disabled={!allowed||busy} id="account-password" type={passwordVisible?"text":"password"} required minLength={screen==="login"?1:8} autoComplete={screen==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className={styles.passwordToggle} aria-label={passwordVisible?"Скрыть пароль":"Показать пароль"} onClick={()=>setPasswordVisible(v=>!v)}>{passwordVisible?"Скрыть":"Показать"}</button></div></div>}
            {(screen==="signup"||screen==="reset")&&<p className={styles.questionHelp}>Пароль должен содержать минимум 8 символов.</p>}
            {screen==="signup"&&<p className={styles["account-muted"]}>Ответы сохранятся в вашем профиле после регистрации. Пароль не входит в анкету.</p>}
            <button data-attention="V2" className={styles["account-primary"]} type="submit" disabled={!allowed||busy||!client}>{busy?"Загрузка…":screen==="forgot"?"Отправить ссылку":screen==="reset"?"Сохранить пароль":screen==="signup"?"Зарегистрироваться":"Войти"}</button>
          </form>
          {screen==="login"&&<details className={styles.savedGuest}><summary>Сохранённые курсы из AI Lab</summary><AccountShortlist/></details>}
          {screen==="login"?<div className={styles["account-auth-links"]}><button type="button" className={styles["account-link"]} onClick={()=>begin()}>Регистрация</button><button type="button" className={styles["account-link"]} onClick={()=>change("forgot")}>Забыли пароль?</button></div>:<button type="button" className={styles["account-link"]} onClick={()=>change(screen==="signup"?"questions":"login")}>Назад</button>}
          {screen==="signup"&&<button className={styles["account-secondary"]} type="button" onClick={()=>change("preview")}>Посмотреть мой профиль и рекомендации</button>}
        </>}
        {notice&&<p className={styles["account-notice"]} role="status">{notice}</p>}
        </div>
      </div>);
  return <AccountContext.Provider value={{open,user,panel:standalone?panel:undefined}}>{children}
    {!standalone&&<dialog ref={dialog} className={styles["account-dialog"]+(isProfile?" "+styles["account-dialog--wide"]:"")} aria-labelledby="account-title" onClose={()=>setPassword("")} onClick={e=>{if(e.target===e.currentTarget)close();}}>{panel}</dialog>}
  </AccountContext.Provider>;
}
export function AccountPageContent(){const account=useContext(AccountContext);return <section className={styles["account-page-content"]} aria-label="Личный кабинет">{account.panel}</section>;}
export function AccountNavButton({className="site-nav__item site-nav__login"}:{className?:string}={}){const account=useContext(AccountContext);return <a className={className} href="/account/" lang="en" aria-current={usePathname()?.replace(/\/$/,"")==="/account"?"page":undefined}>{account.user?"ACCOUNT":"LOGIN"}</a>;}
