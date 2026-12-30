import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { LocalNotifications } from "@capacitor/local-notifications";
import { App } from "@capacitor/app";
import { STR, DATA_AR } from "./i18n.js";
import { ANIM_IDS, PALETTE_IDS, PALETTES, COLOR_KEYS, SWATCHES, FONT_IDS, FONTS, SCALE_MIN, SCALE_MAX, SCALE_STEP, defaultLook, normalizeLook, applyLook, isDarkNow, shownColors, contrast } from "./appearance.js";
import { initScrollHandle } from "./scrollhandle.js";

const NATIVE = Capacitor.isNativePlatform();
const DAY = 86400000;
const COLOR_IDS = ["teal","blue","orange","purple","rose","slate"];
const SOURCE_IDS = ["reported","confirmed","unconfirmed"];
const PATTERN_IDS = ["daily","weekdays","cycle","alternate","confirm"];
const SHORT_PATTERNS = ["daily","weekdays","cycle"];

/* ---------- Language and display mode ---------- */
let ui = {lang:"en", elderly:false, ack:false, tested:false, guideHidden:false, theme:"auto", look:defaultLook()};
const THEME_IDS = ["auto","light","dark"];
const t = (key, vars)=>{ let s=(STR[ui.lang]&&STR[ui.lang][key]); if(s==null) s=STR.en[key]; if(s==null) s=key;
  if(vars) for(const k in vars) s=s.split("{"+k+"}").join(vars[k]); return s; };
const AR = ()=>ui.lang==="ar";
// Shows plan text in Arabic when it is text from the reported plan; your own text is shown as typed.
const tr = s=>{ if(!s) return s; return AR() && DATA_AR[s] ? DATA_AR[s] : s; };
const doseText = s=>{ if(!s) return s; if(!AR()) return s; if(DATA_AR[s]) return DATA_AR[s]; if(/^no dose$/i.test(s)) return t("no_dose"); return s.replace(/(\d+(?:\.\d+)?)\s*mg\b/gi,"$1 ملغ"); };
const LOCALE = ()=>AR() ? "ar-u-ca-gregory-nu-latn" : "en-US";
const doseDir = s=>/[\u0600-\u06FF]/.test(s||"")?"rtl":"ltr";
const isNoDose = s=>/^(no dose|لا جرعة|بدون جرعة)$/i.test((s||"").trim());

/* ---------- Starting plan: empty; each person adds their own medicines ---------- */
const DEFAULT_REMINDERS = {enabled:true, repeatMin:10, stopAfterMin:120, sound:"normal", display:"full"};
const SOUND_IDS = ["alarm","normal","vibrate","silent"], DISPLAY_IDS = ["full","banner","quiet"];
function ymdLocal(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function makeEmptyPlan(){
  const today=new Date(), end=new Date(today.getFullYear()+1,today.getMonth(),today.getDate());
  return {start:ymdLocal(today), end:ymdLocal(end), reminders:{...DEFAULT_REMINDERS}, meds:[]};
}

const clone = o=>JSON.parse(JSON.stringify(o));
let plan = makeEmptyPlan();
// Questions the person wants to ask their doctor; also printed in the report.
let questions = [];
let logs = {};
// Every Taken / Skip / Snooze / note, with its exact time. Used by My Notes and the report.
let events = [];

/* ---------- Storage ---------- */
async function loadState(){
  try{
    const u=await Preferences.get({key:"ui"});
    if(u.value){ const v=JSON.parse(u.value)||{}; ui.lang=v.lang==="ar"?"ar":"en"; ui.elderly=!!v.elderly; ui.ack=!!v.ack; ui.tested=!!v.tested; ui.guideHidden=!!v.guideHidden; ui.theme=THEME_IDS.includes(v.theme)?v.theme:"auto"; ui.look=normalizeLook(v.look);
      if(typeof v.reportedVersion==="string") ui.reportedVersion=v.reportedVersion; if(typeof v.lastVersion==="string") ui.lastVersion=v.lastVersion; }
    const p=await Preferences.get({key:"plan"});
    if(p.value){const v=JSON.parse(p.value); if(v&&Array.isArray(v.meds)) plan=v;}
    else await Preferences.set({key:"plan",value:JSON.stringify(plan)});
    plan.reminders=Object.assign({...DEFAULT_REMINDERS},plan.reminders||{});
    const q=await Preferences.get({key:"questions"});
    if(q.value){ const v=JSON.parse(q.value); if(Array.isArray(v)) questions=v.filter(x=>typeof x==="string"); }
    plan.meds.forEach(m=>{ if(m.remind===undefined) m.remind=true; });
    if(migratePlan(plan,questions)){ await persistPlan(); persistQuestions(); }
    const l=await Preferences.get({key:"logs"});
    if(l.value){ logs=JSON.parse(l.value)||{}; }
    const ev=await Preferences.get({key:"events"});
    if(ev.value){ const v=JSON.parse(ev.value); if(Array.isArray(v)) events=v; }
  }catch(e){ showStore(t("err_read",{e:(e&&e.message||e)})); }
}
let saveLogsTimer=null;
function persistLogs(){
  clearTimeout(saveLogsTimer);
  saveLogsTimer=setTimeout(()=>{ Preferences.set({key:"logs",value:JSON.stringify(logs)}).catch(e=>showStore(t("err_save",{e:(e&&e.message||e)}))); },300);
}
function persistPlan(){
  return Preferences.set({key:"plan",value:JSON.stringify(plan)}).catch(e=>showStore(t("err_plan",{e:(e&&e.message||e)})));
}
let saveEventsTimer=null;
function persistEvents(){
  clearTimeout(saveEventsTimer);
  saveEventsTimer=setTimeout(()=>{ Preferences.set({key:"events",value:JSON.stringify(events)}).catch(e=>showStore(t("err_save",{e:(e&&e.message||e)}))); },300);
}
const ACTION_OF = {"Taken":"taken","Skipped":"skip"};
function addEvent(ev){
  if(ev.id && events.some(x=>x.id===ev.id)) return false;
  if(!ev.id) ev.id="a"+Date.now()+Math.random().toString(36).slice(2,6);
  if(!ev.date && ev.key) ev.date=ev.key.slice(0,10);
  if(!ev.med && ev.key) ev.med=ev.key.slice(11);
  if(!ev.at) ev.at=Date.now();
  events.push(ev); persistEvents(); return true;
}
function persistUi(){ return Preferences.set({key:"ui",value:JSON.stringify(ui)}).catch(()=>{}); }

/* ---------- Older data ----------
   1.0.9 keeps fewer fields per medicine. Older fields are moved, never lost:
   time label → start of Instructions; generic name, timing note and "confirmed" → Note;
   unconfirmed point → Questions for my doctor. Returns true if anything changed. */
function migratePlan(p,qs){
  let changed=false;
  (p.meds||[]).forEach(m=>{
    const has=k=>m[k]!==undefined;
    if(!["slotLabel","generic","prefNote","openNote","timeConfirmed"].some(has)) return;
    changed=true;
    const s=v=>(typeof v==="string"?v.trim():"");
    if(s(m.slotLabel)) m.instrNote=[s(m.slotLabel),s(m.instrNote)].filter(Boolean).join(" · ");
    const lines=[s(m.note)];
    if(s(m.generic)) lines.push(t("mig_generic",{g:s(m.generic)}));
    if(s(m.prefNote)) lines.push(s(m.prefNote));
    if(m.timeConfirmed) lines.push(t("mig_confirmed"));
    m.note=lines.filter(Boolean).join("\n");
    if(s(m.openNote)&&qs){ const q=(s(m.name)?s(m.name)+": ":"")+s(m.openNote); if(!qs.includes(q)) qs.push(q); }
    ["slotLabel","generic","prefNote","openNote","timeConfirmed"].forEach(k=>delete m[k]);
  });
  return changed;
}

/* ---------- Dates and schedule ---------- */
function parseYmd(s){ if(!/^\d{4}-\d{2}-\d{2}$/.test(s||"")) return null; const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); }
function ymd(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function atMidnight(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function daysBetween(a,b){return Math.round((atMidnight(b)-atMidnight(a))/DAY)}
function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
const START = ()=>parseYmd(plan.start), END = ()=>parseYmd(plan.end);
function clampDate(d){if(d<START())return START();if(d>END())return END();return atMidnight(d)}
// A medicine can have a different time on some weekdays (m.dayTimes, 0 = Sunday).
function timeOn(m,d){ const x=m.dayTimes&&d?m.dayTimes[d.getDay()]:""; return x||m.time||""; }
const sortedMeds = day=>{ const d=day||(selected)||new Date(); return plan.meds.slice().sort((a,b)=>timeOn(a,d).localeCompare(timeOn(b,d))); };
// "08:00 (Fri, Sat 10:00)": the main time plus the days that differ.
function timeText(m){
  const by={}; Object.keys(m.dayTimes||{}).map(Number).sort().forEach(i=>{ const v=m.dayTimes[i]; if(v&&v!==m.time) (by[v]=by[v]||[]).push(i); });
  const extra=Object.keys(by).sort().map(v=>by[v].map(i=>wdName(i)).join(AR()?"، ":", ")+" "+v).join("; ");
  return (m.time||"")+(extra?" ("+extra+")":"");
}
const hhmm = d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");

function scheduled(med, d){
  const day = atMidnight(d);
  if(day<START()||day>END()) return null;
  for(const p of med.phases){
    const s=parseYmd(p.start), e=p.end?parseYmd(p.end):null;
    if(!s || day<s || (e && day>e)) continue;
    if(!isOnDay(p,s,day)) return null;
    if(p.pattern==="confirm") return {kind:"unknown",text:(p.doses[0]||"").trim()||t("confirm_fallback"),note:p.note,source:p.source||"unconfirmed"};
    const list=(p.pattern==="alternate"?p.doses:[p.doses[0]]).map(x=>(x||"").trim());
    const tx=list[daysBetween(s,day)%list.length]||"";
    if(!tx || isNoDose(tx)) return {kind:"none",text:"No dose",note:p.note,source:p.source};
    return {kind:"dose",text:tx,note:p.note,source:p.source};
  }
  return null;
}

// Days-of-the-week and on/off cycle patterns skip the medicine entirely on off days.
// Weekdays use 0 = Sunday. A cycle counts from the step's start date, which is always an "on" day.
const cycleOn = p=>Math.max(1,parseInt(p.on,10)||1), cycleOff = p=>Math.max(0,parseInt(p.off,10)||0);
function isOnDay(p,start,day){
  if(p.pattern==="weekdays") return Array.isArray(p.days) && p.days.includes(day.getDay());
  if(p.pattern==="cycle"){ const on=cycleOn(p), off=cycleOff(p); return daysBetween(start,day)%(on+off)<on; }
  return true;
}
const wdName = (i,style)=>new Date(2026,10,22+i).toLocaleDateString(LOCALE(),{weekday:style||"short"});
function scheduleText(p){
  if(p.pattern==="weekdays"){ const d=(p.days||[]).slice().sort(); return d.length===7?t("every_day"):d.length===1?t("sch_weekly",{d:wdName(d[0],"long")}):d.map(i=>wdName(i)).join(AR()?"، ":", "); }
  if(p.pattern==="cycle") return t("sch_cycle",{on:cycleOn(p),off:cycleOff(p)});
  return "";
}

// Stored status values stay in English; only their display is translated.
const STATUSES = [
  {v:"Taken",cls:"taken"},{v:"Skipped",cls:"skipped"},{v:"Held by clinician",cls:"held"},
  {v:"No dose per reported plan",cls:"nodose"},{v:"Needs confirmation",cls:"confirm"}
];
const STATUS_CLS = {"Taken":"taken","Skipped":"skipped","Held by clinician":"held","No dose per reported plan":"nodose","Needs confirmation":"confirm"};
const stLabel = v=>STATUS_CLS[v]?t("st_"+STATUS_CLS[v]):v;
const stShort = v=>STATUS_CLS[v]?t("sh_"+STATUS_CLS[v]):v;

let selected = null;
const $ = id=>document.getElementById(id);
const fmtLong = d=>d.toLocaleDateString(LOCALE(),{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const fmtShort = d=>d.toLocaleDateString(LOCALE(),{weekday:"short",day:"numeric",month:"short",year:"numeric"});
const isToday = d=>ymd(d)===ymd(new Date());
function weekStart(d){const x=atMidnight(d);const dow=(x.getDay()+6)%7;return new Date(x.getTime()-dow*DAY)}
function entry(d,medId){return logs[ymd(d)+"_"+medId]||null}
function effectiveStatus(d,med){
  const e=entry(d,med.id); if(e&&e.status) return e.status;
  const s=scheduled(med,d); if(!s) return null;
  if(s.kind==="none") return "No dose per reported plan";
  if(s.kind==="unknown") return "Needs confirmation";
  return "Not logged";
}
const cvar = c=>"var(--"+(c||"slate")+")", csvar = c=>"var(--"+(c||"slate")+"-soft)";
function showStore(msg){const el=$("storeMsg");el.textContent=msg||"";el.hidden=!msg}

function setLog(medId,dateKey,patch){
  const key=dateKey+"_"+medId;
  const prev=(logs[key]&&logs[key].status)||"";
  const cur=Object.assign({status:"",time:"",note:""},logs[key]||{},patch);
  if(patch.status!==undefined && patch.status!==prev){
    // Undoing a status removes its action from the timeline; any note on it is kept as a note.
    if(prev && ACTION_OF[prev]){
      events=events.filter(e=>{ if(e.key===key && e.action===ACTION_OF[prev]){ if(e.note||e.audio){ e.action="note"; return true; } return false; } return true; });
      persistEvents();
    }
    if(ACTION_OF[patch.status]){
      const s=scheduled(plan.meds.find(m=>m.id===medId)||{phases:[]},parseYmd(dateKey));
      addEvent({key,date:dateKey,med:medId,action:ACTION_OF[patch.status],at:Date.now(),time:hhmm(new Date()),dose:s?s.text:"",note:"",source:"app"});
    }
  }
  if(!cur.status && !cur.time && !cur.note) delete logs[key]; else logs[key]=cur;
  persistLogs();
  if(patch.status!==undefined){ scheduleReminders(); }
}
function markTaken(m,dateKey){
  const patch={status:"Taken"};
  if(isToday(selected)) patch.time=hhmm(new Date());
  openRows.delete(m.id); setLog(m.id,dateKey,patch); render(); saved();
}
let toastTimer=null;
function saved(msgKey){
  const el=$("toast"); el.className="toast"; el.textContent=t(msgKey||"saved_toast"); el.hidden=false;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>{el.hidden=true},1600);
  if(NATIVE){ try{ DoseAlarm.vibrate(); }catch(_){} }
}

/* ---------- Static text and mode ---------- */
function applyUi(){
  const root=document.documentElement;
  root.lang=ui.lang; root.dir=AR()?"rtl":"ltr";
  root.classList.toggle("elder",ui.elderly);
  applyTheme();
  document.title=t("app_title");
  document.querySelectorAll("[data-i18n]").forEach(e=>{ e.textContent=t(e.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-html]").forEach(e=>{ e.innerHTML=t(e.getAttribute("data-i18n-html")); });
  renderBanner();
  $("settingsBtn").setAttribute("aria-label",t("settings_title"));
  $("prevDay").setAttribute("aria-label",t("aria_prev_day")); $("nextDay").setAttribute("aria-label",t("aria_next_day"));
  $("tabbar").setAttribute("aria-label",t("aria_tabs"));
}
// Theme: "auto" follows the phone; light and dark are fixed. Status-bar icons follow the page.
let lastBars=null;
function applyTheme(){
  const root=document.documentElement;
  if(ui.theme==="auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme",ui.theme);
  applyLook(ui.look,ui.theme);
  const style=ui.theme==="light"?SystemBarsStyle.Light:ui.theme==="dark"?SystemBarsStyle.Dark:SystemBarsStyle.Default;
  if(NATIVE && style!==lastBars){ lastBars=style; try{ SystemBars.setStyle({style}).catch(()=>{}); }catch(_){} }
}
// The full disclaimer shows until the person confirms it once; after that a one-line reminder stays.
function renderBanner(){
  const b=$("banner"); b.textContent=""; b.className="banner"+(ui.ack?" short":"");
  b.hidden=!!ui.ack; if(ui.ack) return;
  const p=document.createElement("span"); p.innerHTML=t("banner_html");
  const ok=document.createElement("button"); ok.type="button"; ok.className="btn small"; ok.textContent=t("banner_ok");
  ok.addEventListener("click",()=>{ ui.ack=true; persistUi(); renderBanner(); });
  b.append(p,ok);
}
// Only the main screen shows the top buttons.
let tab="today";
const VIEWS=["trackView","medsView","notesView","editView","backupView","settingsView"];
const TAB_VIEW={today:"trackView",meds:"medsView",notes:"notesView"};
const homeView=()=>TAB_VIEW[tab];
function showChrome(on){
  $("tabbar").hidden=!on; $("settingsBtn").hidden=!on;
  ["remindBox","backupNotice"].forEach(id=>{ if(!on) $(id).hidden=true; });
  document.body.classList.toggle("tabs",on);
  document.querySelectorAll("#tabbar button").forEach(b=>{ if(b.dataset.tab===tab) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
}
function showOnly(id){ VIEWS.forEach(v=>{ $(v).hidden=v!==id; }); if($("toast").classList.contains("dark")) $("toast").hidden=true; showChrome(Object.values(TAB_VIEW).includes(id)); }
function goTab(name){
  if(tab==="notes" && name!=="notes") stopAudio();
  tab=name; notesOpen=name==="notes";
  if(notesOpen){ nv.step=null; nv.msg=""; nv.tlShow=10; }
  if(name==="today") selected=clampDate(new Date());
  showOnly(homeView()); render(); window.scrollTo(0,0);
}

/* ---------- Today view ---------- */
// One status dot per day: all taken, partly taken, nothing taken (past days), or still to come.
function dayStatus(d){
  let due=0, taken=0;
  plan.meds.forEach(m=>{ const sc=scheduled(m,d); if(!sc||sc.kind!=="dose") return; due++; if((entry(d,m.id)||{}).status==="Taken") taken++; });
  if(!due) return "";
  if(taken===due) return "all";
  const past=atMidnight(d)<atMidnight(new Date());
  if(taken) return "part";
  return past?"miss":"open";
}
function renderWeek(){
  const ws=weekStart(selected), wrap=$("week"); wrap.textContent="";
  for(let i=0;i<7;i++){
    const d=addDays(ws,i);
    const inRange=d>=START()&&d<=END();
    const b=el("button",{type:"button",class:"wd"+(isToday(d)?" today":""),"aria-label":fmtLong(d)});
    b.disabled=!inRange;
    if(ymd(d)===ymd(selected)) b.setAttribute("aria-current","date");
    b.append(el("span",{class:"wdn",text:d.toLocaleDateString(LOCALE(),{weekday:"narrow"})}),el("span",{class:"wdd",text:String(d.getDate())}),el("span",{class:"wdot "+(inRange?dayStatus(d):"")}));
    b.addEventListener("click",()=>{selected=d;render()});
    wrap.appendChild(b);
  }
  $("prevDay").disabled = atMidnight(selected)<=START();
  $("nextDay").disabled = atMidnight(selected)>=END();
}

const minsOf = hm=>{ const m=/^(\d{1,2}):(\d{2})$/.exec(hm||""); return m?(+m[1])*60+(+m[2]):null; };
function untilText(hm){
  const now=new Date(), d=minsOf(hm)-(now.getHours()*60+now.getMinutes());
  if(d>=60) return t("in_h",{h:Math.floor(d/60),m:d%60});
  if(d>0) return t("in_min",{n:d});
  if(d>-1) return t("now_due");
  return -d>=60 ? t("late_h",{h:Math.floor(-d/60),m:(-d)%60}) : t("late_min",{n:-d});
}
function renderSummary(){
  const s=$("summary"); s.textContent="";
  let due=0, taken=0, skipped=0;
  plan.meds.forEach(m=>{ const sc=scheduled(m,selected); if(!sc||sc.kind!=="dose") return; due++; const st=(entry(selected,m.id)||{}).status; if(st==="Taken") taken++; else if(st==="Skipped") skipped++; });
  s.hidden=!due; if(!due) return;
  const next=nextDueId(), nm=next&&plan.meds.find(m=>m.id===next);
  const right = !isToday(selected) ? "" : nm ? t("next_at",{t:timeOn(nm,selected)||"--:--"}) : (taken+skipped>=due ? t("all_done") : "");
  const top=el("div",{class:"ptop"},[el("span",{},[el("b",{text:t("prog",{n:taken,total:due})}),document.createTextNode(skipped?" "+t("prog_skipped",{n:skipped}):"")]),el("span",{class:"pnext",text:right})]);
  const bar=el("div",{class:"pbar"},[el("span",{style:"width:"+Math.round(taken/due*100)+"%"})]);
  s.append(top,bar);
}

function nextDueId(){
  if(!isToday(selected)) return null;
  for(const m of sortedMeds()){ if(effectiveStatus(selected,m)==="Not logged" && !isMissed(m,selected) && !isSnoozed(m,selected)) return m.id; }
  return null;
}
/* A dose not logged counts as missed once the reminders for it have stopped
   (the "stop repeating after" time, at least one hour after it was due), or on any past day. */
function isMissed(m,d){
  if(entry(d,m.id)&&entry(d,m.id).status) return false;
  const sc=scheduled(m,d); if(!sc||sc.kind!=="dose") return false;
  const day=atMidnight(d), today=atMidnight(new Date());
  if(day<today) return true; if(day>today) return false;
  const tm=timeOn(m,d); if(!/^\d{2}:\d{2}$/.test(tm)) return false;
  const [h,mi]=tm.split(":").map(Number), due=new Date(d); due.setHours(h,mi,0,0);
  const grace=Math.max(60,Number(plan.reminders.stopAfterMin)||0);
  return Date.now()>due.getTime()+grace*60000;
}
function isSnoozed(m,d){
  if(entry(d,m.id)&&entry(d,m.id).status) return false;
  const k=ymd(d)+"_"+m.id; return events.some(ev=>ev.key===k&&ev.action==="snooze");
}
/* How a dose shows in the Today list:
   "big"  = regular size (the next dose, and skipped / missed / snoozed ones that still need you),
   "small"= compact (upcoming, taken, or days without a dose). */
function rowState(m,d,next){
  const e=entry(d,m.id)||{}, sc=scheduled(m,d);
  if(e.status==="Taken") return {size:"small",kind:"taken"};
  if(e.status==="Skipped") return {size:"big",kind:"skipped"};
  if(e.status) return {size:"small",kind:"other"};
  if(!sc||sc.kind!=="dose") return {size:"small",kind:"nodose"};
  if(m.id===next) return {size:"big",kind:"next"};
  if(isSnoozed(m,d)) return {size:"big",kind:"snoozed"};
  if(isMissed(m,d)) return {size:"big",kind:"missed"};
  return {size:"small",kind:"upcoming"};
}
let scrollToNext=true;   // on opening the app, bring the next dose into view once

function tagEl(kind,label){const s=document.createElement("span");s.className="tag "+kind;s.textContent=label;return s}
const SRC_TAG = {reported:["rep","tag_rep"],confirmed:["conf","tag_conf"],unconfirmed:["unc","tag_unc"]};
const openRows = new Set();
let openDay = null;
const medName = m=>tr(m.name)||t("unnamed");
const doseDisplay = s=>s.kind==="none"?t("no_dose"):doseText(s.text);

function renderEmptyPlan(wrap){
  const card=document.createElement("div"); card.className="ed-med emptyplan"; card.style.setProperty("--c","var(--blue)");
  const h=document.createElement("h3"); h.textContent=t("empty_title");
  const p=document.createElement("p"); p.className="ed-intro"; p.textContent=t("empty_hint");
  const b=document.createElement("button"); b.type="button"; b.className="btn primary bigbtn"; b.textContent=t("add_first");
  b.addEventListener("click",startFirstMed);
  card.append(h,p,b); wrap.appendChild(card);
}
function newMed(list){
  const used=(list||[]).map(m=>m.color), color=["blue","teal","orange","purple","rose","slate"].find(c=>!used.includes(c))||"blue";
  return {id:"m"+Date.now().toString(36),name:"",time:"",color,remind:true,instrNote:"",note:"",sound:"",display:"",
    phases:[{start:ymd(new Date()),end:"",pattern:"daily",doses:[""],note:"",source:"reported"}]};
}
function startFirstMed(){ openEditor(); }

// Colored badge for each medicine card (its color is the medicine's color).
const PILL_SVG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12.5)"/><path d="M9.5 8.3l3.9 5.6"/></svg>';
const CHECK_SVG='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const PERIODS=[["morning",5*60,12*60],["afternoon",12*60,17*60],["evening",17*60,21*60],["night",21*60,29*60]];
function periodOf(hm){ let x=minsOf(hm); if(x==null) return "morning"; if(x<5*60) x+=24*60; return (PERIODS.find(p=>x>=p[1]&&x<p[2])||PERIODS[0])[0]; }
function dot(m){ const d=el("span",{class:"mdot"}); d.style.setProperty("--c",cvar(m.color)); return d; }

// Tags, status choices, taken time and note for one dose; opened from a row or the next-dose card.
function detailEl(m,s,e,st,dateKey){
  const nmText=medName(m);
  const detail=el("div",{class:"detail"});
  const meta=el("div",{class:"meta"});
  const addMeta=(kind,labelKey,txt)=>{ if(!txt) return; const p=el("div"); p.append(tagEl(kind,t(labelKey)),document.createTextNode(txt)); meta.appendChild(p); };
  const st2=SRC_TAG[s.source]||SRC_TAG.reported;
  if(s.note) addMeta(st2[0],st2[1],tr(s.note));
  addMeta("rep","tag_rep", tr(m.instrNote));
  addMeta("pref","tag_note", tr(m.note));
  if(m.remind===false) meta.appendChild(el("div",{text:t("rem_off_med")}));
  const status=el("div",{class:"status",role:"group","aria-label":t("aria_status",{name:nmText})});
  STATUSES.forEach(o=>{
    const b=el("button",{type:"button",class:"st "+o.cls,text:stLabel(o.v)});
    const pressed = e.status ? e.status===o.v : (s.kind!=="dose" && st===o.v);
    b.setAttribute("aria-pressed", String(pressed));
    b.addEventListener("click",()=>{
      const newStatus=(e.status===o.v)?"":o.v; const patch={status:newStatus};
      if(newStatus==="Taken" && !e.time && isToday(selected)) patch.time=hhmm(new Date());
      setLog(m.id,dateKey,patch); render(); saved();
    });
    status.appendChild(b);
  });
  const tid="t-"+m.id, nid="n-"+m.id;
  const ti=el("input",{type:"time",id:tid}); ti.value=e.time||""; ti.addEventListener("change",()=>{setLog(m.id,dateKey,{time:ti.value});renderWeek()});
  const na=el("textarea",{id:nid,placeholder:t("notes_ph")}); na.value=e.note||""; na.addEventListener("input",()=>setLog(m.id,dateKey,{note:na.value}));
  detail.append(meta,status,el("div",{class:"row"},[el("label",{for:tid,text:t("actual_time")}),ti]),el("label",{for:nid,text:t("notes")}),na);
  if(!meta.childNodes.length) meta.remove();
  return detail;
}
/* Taken from the Today list: the card flashes, then shrinks into its compact line,
   and the next dose grows into a card with a short glow in its medicine color. */
// Card animation setting (Settings → Appearance): slow, normal or off. It does not follow the phone's setting.
const reduceMotion=()=>ui.look.anim==="off";
const ANIM_MS={slow:{flash:700,arrive:1300,clear:3200},normal:{flash:260,arrive:250,clear:1700}};
const animMs=()=>ANIM_MS[ui.look.anim]||ANIM_MS.slow;
let anim={taken:null,arrive:null};
function takeAnimated(m,dateKey,card){
  const before=nextDueId();
  const go=()=>{
    anim.taken=m.id;
    takeWithUndo(m,dateKey);   // logs, buzzes, renders
    const after=nextDueId();
    if(after&&after!==before||after&&before===m.id) anim.arrive=after;
    playListAnim();
  };
  if(reduceMotion()||!card){ go(); return; }
  card.classList.add("taking");
  setTimeout(go,animMs().flash);
}
function playListAnim(){
  const {taken,arrive}=anim; anim={taken:null,arrive:null};
  if(reduceMotion()) return;
  const tr=taken&&document.querySelector('#slots [data-med="'+taken+'"]');
  if(tr){ tr.classList.add("justtaken"); setTimeout(()=>tr.classList.remove("justtaken"),animMs().clear); }
  const ar=arrive&&document.querySelector('#slots [data-med="'+arrive+'"]');
  if(ar){
    ar.classList.add("waiting");
    setTimeout(()=>{ ar.classList.remove("waiting"); ar.classList.add("arrive"); const r=ar.getBoundingClientRect(); if(r.bottom>window.innerHeight-90||r.top<60) ar.scrollIntoView({block:"center",behavior:"smooth"}); },animMs().arrive);
    setTimeout(()=>ar.classList.remove("arrive"),animMs().arrive+animMs().clear);
  }
}
function takeWithUndo(m,dateKey){
  markTaken(m,dateKey);
  undoToast(t("taken_toast",{name:medName(m)}),()=>{ setLog(m.id,dateKey,{status:"",time:""}); render(); });
}
let undoTimer=null;
function undoToast(text,fn){
  const box=$("toast"); box.className="toast dark"; box.textContent=""; box.hidden=false;
  const u=el("button",{type:"button",class:"undo",text:t("undo")});
  u.addEventListener("click",()=>{ box.hidden=true; clearTimeout(undoTimer); fn(); });
  box.append(el("span",{text}),u);
  clearTimeout(toastTimer); clearTimeout(undoTimer); undoTimer=setTimeout(()=>{box.hidden=true},5000);
}

function renderSlots(){
  if(!plan.meds.length){ const w=$("slots"); w.textContent=""; if(!guideVisible()) renderEmptyPlan(w); return; }
  if(ui.elderly){ renderElderSlots(); return; }
  const wrap=$("slots"); wrap.textContent="";
  const next=nextDueId(), dateKey=ymd(selected);
  if(openDay!==dateKey){openRows.clear();openDay=dateKey;}
  const groups={};
  let any=false;
  // Every medicine stays in its own time group, in time order. Nothing moves when it is taken.
  sortedMeds().forEach(m=>{
    const s=scheduled(m,selected); if(!s) return;
    any=true;
    const item={m,s,e:entry(selected,m.id)||{},st:effectiveStatus(selected,m),rs:rowState(m,selected,next)};
    const pp=periodOf(timeOn(m,selected)); (groups[pp]=groups[pp]||[]).push(item);
  });
  if(!any){ wrap.appendChild(el("p",{class:"foot",text:t("none_scheduled")})); return; }
  const toggle=m=>{ if(openRows.has(m.id)) openRows.delete(m.id); else openRows.add(m.id); renderSlots(); };

  // Regular size: the next dose, or a dose that still needs attention.
  const bigRow=it=>{
    const {m,s,e,st,rs}=it; const tm=timeOn(m,selected)||"--:--";
    const card=el("article",{class:"nextcard inl "+rs.kind}); card.style.setProperty("--c",cvar(m.color));
    const label = rs.kind==="next" ? [t("next_dose"), tm+" · "+untilText(timeOn(m,selected))]
                : [t("st_"+rs.kind), t("due_at",{t:tm})];
    card.appendChild(el("div",{class:"nhd"},[el("span",{class:"nlabel",text:label[0]}),el("span",{text:label[1]})]));
    const nmRow=el("div",{class:"nname"},[dot(m),el("span",{text:medName(m)})]);
    const ds=el("span",{class:"ndose",text:doseDisplay(s)}); ds.dir=doseDir(ds.textContent); nmRow.appendChild(ds);
    card.appendChild(nmRow);
    const sub=tr(m.instrNote); if(sub) card.appendChild(el("div",{class:"nsub",text:sub}));
    const take=el("button",{type:"button",class:"takebtn",text:t("take"),"aria-label":t("aria_mark",{name:medName(m),dose:doseDisplay(s)})});
    take.addEventListener("click",()=>takeAnimated(m,dateKey,card));
    const isOpen=openRows.has(m.id);
    const more=el("button",{type:"button",class:"morebtn",text:t(isOpen?"less":"more"),"aria-expanded":String(isOpen)});
    more.addEventListener("click",()=>toggle(m));
    card.appendChild(el("div",{class:"nbtns"},[take,more]));
    if(isOpen) card.appendChild(detailEl(m,s,e,st,dateKey));
    if(rs.kind==="next") card.id="nextRow";
    card.dataset.med=m.id;
    return card;
  };
  // Compact: upcoming, taken (only ✓ and the time) and days without a dose.
  const smallRow=it=>{
    const {m,s,e,st,rs}=it; const isOpen=openRows.has(m.id);
    const r=el("article",{class:"drow compact "+rs.kind+(rs.kind==="taken"?" done":"")});
    const main=el("button",{type:"button",class:"dmain","aria-expanded":String(isOpen)});
    main.append(el("span",{class:"dtime",text:timeOn(m,selected)||"--:--"}),dot(m));
    const nm=el("span",{class:"dname"},[el("span",{text:medName(m)})]);
    if(rs.kind!=="taken"){ const ds=el("span",{class:"ddose",text:doseDisplay(s)}); ds.dir=doseDir(ds.textContent); nm.appendChild(ds); }
    main.appendChild(nm);
    main.addEventListener("click",()=>toggle(m));
    r.appendChild(main);
    if(rs.kind==="taken") r.appendChild(takenMark(e));
    else if(rs.kind==="other"||rs.kind==="nodose") r.appendChild(el("span",{class:"badge "+(STATUS_CLS[st]||"nodose"),text:stShort(st)}));
    if(isOpen) r.appendChild(detailEl(m,s,e,st,dateKey));
    r.dataset.med=m.id;
    return r;
  };
  PERIODS.forEach(([p])=>{
    const g=groups[p]; if(!g||!g.length) return;
    wrap.appendChild(el("h3",{class:"grp",text:t("per_"+p)}));
    g.forEach(it=>wrap.appendChild(it.rs.size==="big"?bigRow(it):smallRow(it)));
  });
  bringNextIntoView();
}
function bringNextIntoView(){
  if(!scrollToNext) return; scrollToNext=false;
  const n=document.getElementById("nextRow"); if(!n) return;
  requestAnimationFrame(()=>{ const r=n.getBoundingClientRect(); if(r.bottom>window.innerHeight-90||r.top<0) n.scrollIntoView({block:"center"}); });
}
// Taken: a clear check mark and the time only.
function takenMark(e){
  const b=el("span",{class:"badge taken tmark","aria-label":t("taken_at",{t:e.time||""})});
  const i=el("span",{class:"bcheck","aria-hidden":"true"}); i.innerHTML=CHECK_SVG; b.appendChild(i);
  if(e.time) b.appendChild(el("span",{text:e.time}));
  return b;
}

// Elderly mode: the next dose as one large card, then a short list for later.
function renderElderSlots(){
  const wrap=$("slots"); wrap.textContent="";
  const next=nextDueId(), dateKey=ymd(selected);
  let any=false;
  sortedMeds().forEach(m=>{
    const s=scheduled(m,selected); if(!s) return; any=true;
    const e=entry(selected,m.id)||{}, st=effectiveStatus(selected,m), rs=rowState(m,selected,next);
    const tm=timeOn(m,selected)||"--:--";
    if(rs.size==="big"){
      const card=el("article",{class:"ecard "+(rs.kind==="next"?"next":"attn "+rs.kind)}); card.style.setProperty("--c",cvar(m.color));
      card.appendChild(el("div",{class:"etop"},[el("span",{class:"etime",text:rs.kind==="next"?t("el_next_at",{t:tm}):t("st_"+rs.kind)+" · "+t("due_at",{t:tm})})]));
      card.appendChild(el("div",{class:"ename",text:medName(m)}));
      const ds=el("div",{class:"edose",text:doseText(s.text)}); ds.dir=doseDir(ds.textContent); card.appendChild(ds);
      if(m.instrNote) card.appendChild(el("div",{class:"enote",text:tr(m.instrNote)}));
      const big=el("button",{type:"button",class:"ebig",text:t("el_took"),"aria-label":t("aria_mark",{name:medName(m),dose:doseText(s.text)})});
      big.addEventListener("click",()=>takeAnimated(m,dateKey,card));
      card.appendChild(big);
      if(rs.kind!=="skipped"){
        const sk=el("button",{type:"button",class:"btn ebtn2",text:t("el_skip")});
        sk.addEventListener("click",()=>{setLog(m.id,dateKey,{status:"Skipped"});render();saved()});
        card.appendChild(sk);
      }
      if(rs.kind==="next") card.id="nextRow";
      card.dataset.med=m.id;
      wrap.appendChild(card); return;
    }
    const r=el("div",{class:"erowl compact "+rs.kind},[el("b",{text:tm}),dot(m),el("span",{class:"dname",text:medName(m)})]);
    r.dataset.med=m.id;
    if(rs.kind==="taken"){
      r.appendChild(takenMark(e));
      const u=el("button",{type:"button",class:"btn",text:t("el_undo")});
      u.addEventListener("click",()=>{setLog(m.id,dateKey,{status:"",time:""});render();saved()});
      r.appendChild(u);
    }else if(rs.kind==="upcoming"){
      const d=el("span",{class:"ddose",text:doseDisplay(s)}); d.dir=doseDir(d.textContent); r.querySelector(".dname").appendChild(d);
    }else r.appendChild(el("span",{class:"badge "+(STATUS_CLS[st]||"nodose"),text:stShort(st)}));
    wrap.appendChild(r);
  });
  if(!any){ wrap.appendChild(el("p",{class:"foot",text:t("none_scheduled")})); return; }
  bringNextIntoView();
}

function render(){
  applyUi();
  if(!selected) selected=clampDate(new Date());
  selected=clampDate(selected);
  const dd=atMidnight(selected), diff=daysBetween(new Date(),dd);
  $("dayTitle").textContent = diff===0?t("today"):diff===-1?t("yesterday"):diff===1?t("tomorrow"):selected.toLocaleDateString(LOCALE(),{weekday:"long"});
  $("daySub").textContent = selected.toLocaleDateString(LOCALE(),{day:"numeric",month:"long",year:dd.getFullYear()===new Date().getFullYear()?undefined:"numeric"})+(diff!==0?" · "+t("back_today"):"");
  renderWeek(); renderSummary(); renderGuide(); renderSlots(); renderRemindBox();
  // With no medicines yet, the day navigation has nothing to show.
  document.querySelectorAll("#trackView .dayline,#week,#summary").forEach(e=>e.classList.toggle("noplan",!plan.meds.length));
  if(tab==="meds") renderMedsView();
  renderBackupNotice();
  renderQuestions();
  if(notesOpen) renderNotes();
  if(backupOpen) renderBackup();
  if(settingsOpen) renderSettings();
}
const hasTags = ()=>plan.meds.some(m=>m.instrNote||m.note||m.phases.some(p=>p.note||p.source==="confirmed"||p.source==="unconfirmed"));

/* ---------- Medicines tab ---------- */
function medScheduleText(m){
  const today=atMidnight(new Date());
  const ph=m.phases.find(p=>{ const a=parseYmd(p.start), b=p.end?parseYmd(p.end):null; return a&&a<=today&&(!b||b>=today); }) || m.phases[m.phases.length-1] || {};
  const how = ph.pattern==="weekdays"||ph.pattern==="cycle" ? scheduleText(ph) : ph.pattern==="alternate" ? t("pat_alternate") : t("every_day");
  return [how, timeText(m)].filter(Boolean).join(" · ");
}
function medCurrentDose(m){
  const sc=scheduled(m,new Date()); if(sc&&sc.kind==="dose") return doseText(sc.text);
  const ph=m.phases[m.phases.length-1]; return ph?doseText((ph.doses[0]||"").trim()):"";
}
function renderMedsView(){
  const v=$("medsView"); v.textContent="";
  const add=el("button",{type:"button",class:"btn primary",text:t("meds_add")}); add.addEventListener("click",startFirstMed);
  v.appendChild(el("div",{class:"nhead"},[el("h2",{text:t("meds_title"),style:"margin:0"}),add]));
  if(!plan.meds.length){ renderEmptyPlan(v); return; }
  const list=el("div",{class:"medlist"});
  sortedMeds().forEach(m=>{
    const b=el("button",{type:"button",class:"medmain"});
    const head=el("span",{class:"mcname"},[el("b",{text:medName(m)})]);
    const dz=medCurrentDose(m); if(dz){ const d=el("span",{class:"mcdose",text:dz}); d.dir=doseDir(dz); head.appendChild(d); }
    const badge=el("span",{class:"mcbadge","aria-hidden":"true"}); badge.innerHTML=PILL_SVG;
    const body=el("span",{class:"mcbody"},[head,el("span",{class:"mcsched",text:medScheduleText(m)})]);
    const tags=el("span",{class:"mctags"});
    if(m.instrNote) tags.appendChild(tagEl("rep",tr(m.instrNote)));
    if(m.remind===false) tags.appendChild(tagEl("pref",t("rem_off_short")));
    if(tags.childNodes.length) body.appendChild(tags);
    b.append(badge,body);
    b.addEventListener("click",()=>openEditor(m.id));
    const mb=el("button",{type:"button",class:"medmenu","aria-label":t("aria_medmenu",{name:medName(m)}),text:"⋯"});
    mb.addEventListener("click",()=>medMenu(m));
    const card=el("article",{class:"medcard"},[b,mb]); card.style.setProperty("--c",cvar(m.color));
    list.appendChild(card);
  });
  v.appendChild(list);
  v.appendChild(el("p",{class:"foot center",text:t("meds_hint")}));
}

/* ---------- Questions for my doctor ---------- */
function persistQuestions(){ Preferences.set({key:"questions",value:JSON.stringify(questions)}).catch(e=>showStore(t("err_save",{e:(e&&e.message||e)}))); }
function renderQuestions(){
  const box=$("questionsList"); if(!box) return; box.textContent="";
  if($("questionsCount")) $("questionsCount").textContent=questions.length?" ("+questions.length+")":"";
  if(!questions.length) box.appendChild(Object.assign(document.createElement("p"),{className:"foot",textContent:t("q_empty")}));
  const ul=document.createElement("ul"); ul.className="qlist";
  questions.forEach((q,i)=>{
    const li=document.createElement("li");
    const sp=document.createElement("span"); sp.textContent=q;
    const rm=document.createElement("button"); rm.type="button"; rm.className="btn small"; rm.textContent="✕";
    rm.setAttribute("aria-label",t("q_remove",{q}));
    rm.addEventListener("click",()=>{ questions.splice(i,1); persistQuestions(); renderQuestions(); });
    li.append(sp,rm); ul.appendChild(li);
  });
  if(questions.length) box.appendChild(ul);
  const row=document.createElement("div"); row.className="row qadd";
  const lab=document.createElement("label"); lab.htmlFor="qInput"; lab.className="sr"; lab.textContent=t("q_new");
  const inp=document.createElement("input"); inp.type="text"; inp.id="qInput"; inp.placeholder=t("q_placeholder");
  const add=document.createElement("button"); add.type="button"; add.className="btn"; add.textContent=t("q_add");
  const doAdd=()=>{ const v=inp.value.trim(); if(!v) return; questions.push(v); persistQuestions(); renderQuestions(); saved(); };
  add.addEventListener("click",doAdd); inp.addEventListener("keydown",e=>{ if(e.key==="Enter") doAdd(); });
  row.append(lab,inp,add); box.appendChild(row);
}

/* ---------- Reminders (native full-screen alerts) ---------- */
const DoseAlarm = registerPlugin("DoseAlarm");
const DAYS_AHEAD = 7;          // alerts are set this many days ahead; opening the app extends them
const RELEASES_URL = "https://github.com/swaidi/jadwal/releases/latest";
let remindState = {notifications:true, overlay:true, fullScreen:true, exact:true, count:0, until:null, error:"", version:""};

async function refreshPermissions(){
  if(!NATIVE) return;
  try{
    const s=await DoseAlarm.getStatus();
    remindState.notifications=!!s.notifications; remindState.overlay=!!s.overlay;
    remindState.fullScreen=!!s.fullScreen; remindState.exact=!!s.exact; remindState.version=s.version||"";
  }catch(e){ remindState.error=String(e&&e.message||e); }
}

let schedTimer=null;
function scheduleReminders(){ clearTimeout(schedTimer); schedTimer=setTimeout(doSchedule,400); }

function buildReminderList(now){
  const r=plan.reminders||DEFAULT_REMINDERS;
  const stop=Math.max(0,Number(r.stopAfterMin)||0);
  const list=[]; let lastDay=null;
  if(!r.enabled) return {list,lastDay};
  const today=atMidnight(now);
  for(let i=-1;i<=DAYS_AHEAD;i++){
    const day=addDays(today,i);
    if(day<START()||day>END()) continue;
    const dk=ymd(day);
    for(const m of sortedMeds()){
      const tm=timeOn(m,day);
      if(m.remind===false || !/^\d{2}:\d{2}$/.test(tm)) continue;
      const s=scheduled(m,day); if(!s || s.kind==="none") continue;
      const e=logs[dk+"_"+m.id]; if(e && e.status) continue;
      const [hh,mm]=tm.split(":").map(Number);
      const base=new Date(day.getFullYear(),day.getMonth(),day.getDate(),hh,mm,0,0);
      const name=tr(m.name)||t("medicine");
      const unknown=s.kind==="unknown";
      const stopMin=unknown?0:stop;
      if(base.getTime()+stopMin*60000 < now.getTime()-60000) continue;
      const dose=unknown?t("al_no_dose"):doseText(s.text);
      const ins=tr(m.instrNote);
      list.push({key:dk+"_"+m.id, base:base.getTime(), stopMin,
        title: unknown?t("al_confirm_title",{name}):(name+" "+dose),
        name, dose,
        body: unknown?t("al_confirm_body",{name}):((ins?ins+". ":"")+t("al_body_end")),
        due: tm, canSkip: !unknown,
        sound: SOUND_IDS.includes(m.sound)?m.sound:(r.sound||"normal"), display: DISPLAY_IDS.includes(m.display)?m.display:(r.display||"full")});
      if(!lastDay || day>lastDay) lastDay=day;
    }
  }
  return {list,lastDay};
}

function nativeLabels(){
  const keys=Object.keys(STR.en).filter(k=>k.startsWith("n_"));
  const o={}; keys.forEach(k=>o[k.slice(2)]=t(k)); return o;
}

// Entries from the alert screen and the notification: actions (taken/skip/snooze) and notes.
function applyAction(act){
  if(!act || !act.key || act.key.length<12) return false;
  const dk=act.key.slice(0,10), med=act.key.slice(11);
  const at=Number(act.at)||Date.now();
  if(act.kind==="note"){
    if(act.id && events.some(e=>(e.noteIds||[]).includes(act.id) || e.id===act.id)) return false;
    const target=act.ref?events.find(e=>e.id===act.ref):null;
    if(target){
      if(act.text) target.note=(target.note?target.note+"\n":"")+act.text;
      if(act.audio){ target.audio=act.audio; target.audioMs=act.audioMs||0; }
      target.noteIds=(target.noteIds||[]).concat(act.id?[act.id]:[]);
      persistEvents();
    }else{
      addEvent({id:act.id,key:act.key,date:dk,med,action:"note",at,time:act.time||"",dose:act.dose||"",note:act.text||"",audio:act.audio||"",audioMs:act.audioMs||0,source:act.source||"alert"});
    }
    return true;
  }
  const action=act.action;
  if(!["taken","skip","snooze"].includes(action)) return false;
  if(act.id && events.some(e=>e.id===act.id)) return false;
  addEvent({id:act.id,key:act.key,date:dk,med,action,at,time:act.time||"",dose:act.dose||"",note:"",source:act.source||"alert"});
  if(action==="snooze") return true;
  const status=action==="taken"?"Taken":"Skipped";
  const cur=Object.assign({status:"",time:"",note:""},logs[act.key]||{});
  cur.status=status; if(status==="Taken" && !cur.time) cur.time=act.time||"";
  logs[act.key]=cur; persistLogs();
  return true;
}

async function takeNativeActions(){
  if(!NATIVE) return;
  try{
    const r=await DoseAlarm.takeActions();
    let changed=false;
    (r.actions||[]).forEach(a=>{ if(applyAction(a)) changed=true; });
    if(changed && !draft) render();
  }catch(_){}
}

async function doSchedule(){
  await takeNativeActions();
  const now=new Date();
  const {list,lastDay}=buildReminderList(now);
  remindState.count=list.length; remindState.until=lastDay; remindState.error="";
  if(NATIVE){
    const r=plan.reminders||DEFAULT_REMINDERS;
    try{ await DoseAlarm.setAlarms({alarms:list, repeatMin:Math.max(1,Number(r.repeatMin)||10), lang:ui.lang, elderly:ui.elderly, theme:ui.theme, labels:nativeLabels(), sound:r.sound||"normal", display:r.display||"full"}); }
    catch(e){ remindState.error=String(e&&e.message||e); }
  }
  renderRemindBox();
}

async function setupNotifications(){
  if(!NATIVE) return;
  // Build 1 used standard notifications; clear any that are still queued.
  try{
    const p=await LocalNotifications.getPending();
    if(p.notifications.length) await LocalNotifications.cancel({notifications:p.notifications.map(n=>({id:n.id}))});
  }catch(_){}
  try{
    await DoseAlarm.addListener("doseAction", a=>{ if(applyAction(a)){ if(!draft) render(); scheduleReminders(); } });
  }catch(_){}
}

// Permissions still missing for the chosen alert display, most important first.
function missingPerms(){
  const out=[];
  if(!NATIVE) return out;
  if(!remindState.notifications) out.push({label:t("allow_notif"),text:t("rb_notif"),fn:async()=>{ try{await LocalNotifications.requestPermissions();}catch(_){} await refreshPermissions(); if(!remindState.notifications){ try{await DoseAlarm.openFullScreenSettings();}catch(_){} } }});
  if(!remindState.exact) out.push({label:t("allow_exact"),text:t("rb_exact"),fn:()=>DoseAlarm.openExactAlarmSettings()});
  if(usesFullScreen()){
    if(!remindState.overlay) out.push({label:t("allow_overlay"),text:t("rb_overlay"),fn:()=>DoseAlarm.openOverlaySettings()});
    if(!remindState.fullScreen) out.push({label:t("allow_fs"),text:t("rb_fs"),fn:()=>DoseAlarm.openFullScreenSettings()});
  }
  return out;
}
const usesFullScreen = ()=>{ const r=plan.reminders||DEFAULT_REMINDERS; return r.display==="full"||plan.meds.some(m=>m.display==="full"); };
const levelText = ()=>{ const r=plan.reminders||DEFAULT_REMINDERS; return t("snd_"+(r.sound||"normal"))+" · "+t("dsp_"+(r.display||"full")); };

function renderRemindBox(){
  const box=$("remindBox"); box.textContent=""; box.className="remind";
  const r=plan.reminders||{};
  const add=(html)=>{const s=document.createElement("span");s.innerHTML=html;box.appendChild(s);return s};
  const btn=(txt,fn)=>{const b=document.createElement("button");b.className="btn";b.type="button";b.textContent=txt;b.addEventListener("click",fn);box.appendChild(b)};
  box.hidden=guideVisible() || !plan.meds.length || !NATIVE || $("tabbar").hidden;
  if(box.hidden) return;
  if(!r.enabled){ add(t("rb_off_html")); btn(t("settings_btn"),openSettings); return; }
  const missing=missingPerms();
  if(missing.length){
    box.classList.add("bad");
    const m=missing[0];
    add("<b>"+escapeHtml(m.text)+"</b>"); btn(m.label,async()=>{ try{await m.fn();}catch(_){} await refreshPermissions(); render(); });
    return;
  }
  if(remindState.error){ box.classList.add("bad"); add(t("rb_error_html",{e:escapeHtml(remindState.error)})); btn(t("try_again"),scheduleReminders); return; }
  const until=remindState.until?remindState.until.toLocaleDateString(LOCALE(),{weekday:"short",day:"numeric",month:"short"}):null;
  box.hidden=true;
}

/* ---------- Getting-started guide ---------- */
const guideSteps = ()=>({
  med: plan.meds.length>0,
  perms: NATIVE && missingPerms().length===0,
  test: !!ui.tested
});
function guideVisible(){
  if(ui.guideHidden) return false;
  const g=guideSteps(); return !(g.med && g.perms && g.test);
}
async function runTestAlert(){
  ui.tested=true; persistUi();
  if(!NATIVE){ saved("test_web"); render(); return; }
  const r=plan.reminders||DEFAULT_REMINDERS;
  try{ await DoseAlarm.testAlert({sound:r.sound||"normal", display:r.display||"full", title:t("test_title"), name:t("test_name"), dose:t("test_dose"), body:t("test_body"), due:hhmm(new Date())}); }catch(_){}
  saved("test_sent"); render();
}
function renderGuide(){
  const box=$("guide"); box.textContent="";
  box.hidden=!guideVisible(); if(box.hidden) return;
  const g=guideSteps();
  const head=el("div",{class:"ghead"},[el("h3",{text:t("g_title")})]);
  const lang=el("button",{type:"button",class:"btn small",text:t("lang_toggle")}); lang.lang=AR()?"en":"ar";
  lang.addEventListener("click",()=>{ ui.lang=AR()?"en":"ar"; persistUi(); render(); scheduleReminders(); });
  head.appendChild(lang);
  box.appendChild(head);
  box.appendChild(el("p",{class:"ed-intro",text:t("g_intro")}));
  const firstOpen = !g.med ? "med" : !g.perms ? "perms" : "test";
  const step=(id,n,title,hint,done,action)=>{
    const li=el("div",{class:"gstep"+(done?" done":"")+(id===firstOpen?" current":"")});
    li.appendChild(el("span",{class:"gnum",text:done?"✓":String(n)}));
    const body=el("div",{class:"gbody"},[el("b",{text:title})]);
    if(!done && hint) body.appendChild(el("span",{class:"ghint",text:hint}));
    if(!done && action) body.appendChild(action);
    li.appendChild(body); box.appendChild(li);
  };
  const b=(txt,fn,primary)=>{ const x=el("button",{type:"button",class:"btn"+(primary?" primary":""),text:txt}); x.addEventListener("click",fn); return x; };
  step("med",1,t("g1_title"),t("g1_hint"),g.med,b(t("g1_btn"),startFirstMed,firstOpen==="med"));
  let permAct=null, permHint=t("g2_hint");
  if(!NATIVE) permHint=t("g_web");
  else { const m=missingPerms()[0]; if(m){ permHint=m.text; permAct=b(m.label,async()=>{ try{await m.fn();}catch(_){} await refreshPermissions(); render(); },firstOpen==="perms"); } }
  step("perms",2,t("g2_title"),permHint,g.perms,permAct);
  step("test",3,t("g3_title"),t("g3_hint"),g.test,b(t("test_btn"),runTestAlert,firstOpen==="test"));
  const hide=el("button",{type:"button",class:"linkbtn",text:t("g_hide")});
  hide.addEventListener("click",()=>{ ui.guideHidden=true; persistUi(); render(); });
  box.appendChild(hide);
}

/* ---------- Settings ---------- */
let settingsOpen=false, settingsToBackup=false;
function openSettings(){
  settingsOpen=true; if(!settingsToBackup) setPage="main"; refreshPermissions().then(()=>{ if(settingsOpen) renderSettings(); });
  showOnly("settingsView");
  renderSettings(); window.scrollTo(0,0);
}
function closeSettings(){
  settingsOpen=false; showOnly(homeView()); render();
}
function saveReminders(){ persistPlan(); scheduleReminders(); saved(); renderSettings(); }
function choiceList(name,ids,value,labelKey,descKey,onPick){
  const wrap=el("div",{class:"choices",role:"radiogroup"});
  ids.forEach(id=>{
    const inp=el("input",{type:"radio",name,id:name+"-"+id,value:id}); inp.checked=id===value;
    inp.addEventListener("change",()=>{ if(inp.checked) onPick(id); });
    const lab=el("label",{class:"choice",for:name+"-"+id},[inp,el("span",{class:"ctext"},[el("b",{text:t(labelKey+id)}),el("span",{text:t(descKey+id)})])]);
    wrap.appendChild(lab);
  });
  return wrap;
}
function minuteSelect(id,label,value,options,fmt,onChange){
  const opts=options.slice(); if(!opts.includes(value)) opts.push(value); opts.sort((a,b)=>a-b);
  return selectField(id,label,opts.map(v=>[String(v),fmt(v)]),String(value),x=>onChange(Number(x)));
}
/* Settings: a short list; each row opens its own small page.
   setPage: main | lang | theme | alerts | snd | dsp | rep | stop | about */
let setPage="main";
const SET_PARENT={anim:"look",lang:"main",look:"main",theme:"look",colors:"look",font:"look",alerts:"main",about:"main",snd:"alerts",dsp:"alerts",rep:"alerts",stop:"alerts",col_main:"colors",col_taken:"colors",col_bg:"colors",col_text:"colors"};
function settingsBack(){ if(setPage==="main") closeSettings(); else { setPage=SET_PARENT[setPage]||"main"; renderSettings(); window.scrollTo(0,0); } }
function renderSettings(){
  const v=$("settingsView"); v.textContent="";
  const titles={anim:"set_anim",main:"settings_title",lang:"set_lang",look:"set_look",colors:"set_colors",font:"set_font",col_main:"colk_main",col_taken:"colk_taken",col_bg:"colk_bg",col_text:"colk_text",theme:"set_theme",alerts:"set_alerts",snd:"set_sound",dsp:"set_display",rep:"ed_rep",stop:"ed_stop",about:"set_about"};
  const back=el("button",{type:"button",class:"backbtn"},[el("span",{class:"flipx",text:"‹"}),document.createTextNode(" "+t("back_plain"))]);
  back.addEventListener("click",settingsBack);
  v.appendChild(el("div",{class:"edhead"},[back,el("h2",{text:t(titles[setPage]||"settings_title")})]));
  const list=el("div",{class:"setlist"}); v.appendChild(list);
  const go=pg=>()=>{ setPage=pg; renderSettings(); window.scrollTo(0,0); };
  const row=(label,value,fn)=>{ const b=el("button",{type:"button",class:"setrow"},[el("span",{class:"sl",text:label}),el("span",{class:"sv",text:value||""}),el("span",{class:"chevr flipx","aria-hidden":"true",text:"›"})]); b.addEventListener("click",fn); list.appendChild(b); return b; };
  const sw=(label,on,fn,hint)=>{ const b=el("button",{type:"button",class:"setrow",role:"switch","aria-checked":String(!!on)},[el("span",{class:"sl"},[el("span",{text:label}),hint?el("small",{text:hint}):null]),el("span",{class:"switch"+(on?" on":"")})]); b.addEventListener("click",fn); list.appendChild(b); return b; };
  // A picker page: one row per choice, a tick on the chosen one, back after picking.
  const pick=(opts,value,fn)=>opts.forEach(([id,label,desc])=>{
    const on=String(id)===String(value);
    const b=el("button",{type:"button",class:"setrow pick",role:"radio","aria-checked":String(on)},[el("span",{class:"sl"},[el("span",{text:label}),desc?el("small",{text:desc}):null]),el("span",{class:"tickmark",text:on?"✓":""})]);
    b.addEventListener("click",()=>{ fn(id); settingsBack(); }); list.appendChild(b);
  });
  const uiChange=()=>{ persistUi(); render(); scheduleReminders(); };
  const r=plan.reminders;
  const minTxt=x=>x?t("min_n",{n:x}):t("no_repeat");
  const opts=(arr,cur)=>{ const o=arr.slice(); if(!o.includes(cur)) o.push(cur); return o.sort((a,b)=>a-b); };

  switch(setPage){
    case "main":
      row(t("set_lang"),AR()?"العربية":"English",go("lang"));
      row(t("set_look"),t("th_"+ui.theme)+" · "+t("pal_"+ui.look.palette),go("look"));
      sw(t("set_elder"),ui.elderly,()=>{ ui.elderly=!ui.elderly; uiChange(); },t("set_elder_hint"));
      row(t("set_alerts"),r.enabled?t("on"):t("off"),go("alerts"));
      row(t("backup_btn"),lastBackup?t("bk_last_short",{d:fmtShort(lastBackup)}):"",()=>{ settingsToBackup=true; settingsOpen=false; openBackup(); });
      row(t("set_about"),NATIVE&&remindState.version?remindState.version:"",go("about"));
      break;
    case "lang": pick([["en","English"],["ar","العربية"]],ui.lang,x=>{ ui.lang=x; uiChange(); }); break;
    case "theme": pick(THEME_IDS.map(id=>[id,t("th_"+id)]),ui.theme,x=>{ ui.theme=x; uiChange(); }); break;
    case "look": renderLookPage(v,list,row,go,uiChange); break;
    case "anim": pick(ANIM_IDS.map(id=>[id,t("anim_"+id),t("anim_d_"+id)]),ui.look.anim,x=>{ ui.look.anim=x; uiChange(); }); break;
    case "colors": renderColorsPage(v,list,row,go,uiChange); break;
    case "font": pick(FONT_IDS.map(id=>[id,t("font_"+id)]),ui.look.font,x=>{ ui.look.font=x; uiChange(); });
      list.querySelectorAll(".setrow.pick .sl > span:first-child").forEach((sp,i)=>{ sp.style.fontFamily=FONTS[FONT_IDS[i]]+",sans-serif"; sp.textContent=t("font_"+FONT_IDS[i])+" · "+(AR()?"جدول الدواء":"Medicine plan"); });
      break;
    case "col_main": case "col_taken": case "col_bg": case "col_text": renderColorPicker(v,setPage.slice(4),uiChange); break;
    case "alerts":
      sw(t("ed_rem_on"),r.enabled,()=>{ r.enabled=!r.enabled; saveReminders(); });
      if(r.enabled){
        row(t("set_sound"),t("snd_"+(r.sound||"normal")),go("snd"));
        row(t("set_display"),t("dsp_"+(r.display||"full")),go("dsp"));
        row(t("ed_rep"),t("min_n",{n:Number(r.repeatMin)||10}),go("rep"));
        row(t("ed_stop"),minTxt(Number(r.stopAfterMin)||0),go("stop"));
        v.appendChild(el("p",{class:"ed-intro",text:t("set_permed")}));
        missingPerms().forEach(m=>{
          const b=el("button",{type:"button",class:"btn",text:m.label}); b.addEventListener("click",async()=>{ try{await m.fn();}catch(_){} await refreshPermissions(); renderSettings(); });
          v.appendChild(el("div",{class:"remind bad"},[el("b",{text:m.text}),b]));
        });
        const tb=el("button",{type:"button",class:"btn primary bigbtn",text:t("test_btn")}); tb.addEventListener("click",runTestAlert);
        v.appendChild(tb);
        if(!NATIVE) v.appendChild(el("p",{class:"foot",text:t("rb_web")}));
      }
      break;
    case "snd": pick(SOUND_IDS.map(x=>[x,t("snd_"+x),t("snd_d_"+x)]),r.sound||"normal",x=>{ r.sound=x; saveReminders(); }); break;
    case "dsp": pick(DISPLAY_IDS.map(x=>[x,t("dsp_"+x),t("dsp_d_"+x)]),r.display||"full",x=>{ r.display=x; saveReminders(); }); break;
    case "rep": pick(opts([5,10,15,20,30,60],Number(r.repeatMin)||10).map(x=>[x,t("min_n",{n:x})]),Number(r.repeatMin)||10,x=>{ r.repeatMin=Number(x); saveReminders(); }); break;
    case "stop": pick(opts([0,30,60,120,180,240,360],Number(r.stopAfterMin)||0).map(x=>[x,minTxt(x)]),Number(r.stopAfterMin)||0,x=>{ r.stopAfterMin=Number(x); saveReminders(); }); break;
    case "about": {
      const ver=remindState.version||"";
      v.appendChild(el("p",{class:"ed-intro",text:NATIVE?t("version",{v:(ver||"?")}):"Jadwal"}));
      const ub=el("button",{type:"button",class:"btn bigbtn",text:t("update_app")}); ub.addEventListener("click",()=>openLink(RELEASES_URL));
      const gb=el("button",{type:"button",class:"btn bigbtn",text:t("g_show")}); gb.addEventListener("click",()=>{ ui.guideHidden=false; ui.tested=false; persistUi(); setPage="main"; closeSettings(); });
      const rb=el("button",{type:"button",class:"btn bigbtn",text:t("rp_problem")}); rb.addEventListener("click",reportProblem);
      v.append(ub,gb,rb);
      if(ui.reportedVersion) v.appendChild(el("p",{class:"okmsg",text:t("rp_problem_done",{v:ui.reportedVersion})}));
      const p=el("p",{class:"foot"}); p.innerHTML=t("banner_html"); v.appendChild(p);
      v.appendChild(el("p",{class:"foot",text:t("data_foot")}));
      break;
    }
  }
  if(!list.childNodes.length) list.remove();
}
/* ---------- Appearance pages ---------- */
const lookMode=()=>isDarkNow(ui.theme)?"dark":"light";
function renderLookPage(v,list,row,go,uiChange){
  row(t("set_theme"),t("th_"+ui.theme),go("theme"));
  row(t("set_colors"),t("pal_"+ui.look.palette)+(Object.keys(ui.look.colors[lookMode()]).length?" · "+t("pal_changed"):""),go("colors"));
  row(t("set_font"),t("font_"+ui.look.font),go("font"));
  row(t("set_anim"),t("anim_"+ui.look.anim),go("anim"));
  // Text size slider
  const box=el("div",{class:"setslider"});
  const lab=el("label",{for:"fsize"},[el("span",{text:t("set_size")}),el("b",{text:Math.round(ui.look.scale*100)+"%"})]);
  const r=el("input",{type:"range",id:"fsize",min:String(SCALE_MIN),max:String(SCALE_MAX),step:String(SCALE_STEP)}); r.value=String(ui.look.scale);
  r.addEventListener("input",()=>{ ui.look.scale=Number(r.value); lab.querySelector("b").textContent=Math.round(ui.look.scale*100)+"%"; applyLook(ui.look,ui.theme); });
  r.addEventListener("change",()=>persistUi());
  box.append(lab,r,el("div",{class:"slidends"},[el("span",{class:"sm",text:"A"}),el("span",{class:"lg",text:"A"})]));
  v.appendChild(box);
  const reset=el("button",{type:"button",class:"btn bigbtn",text:t("look_reset")});
  reset.addEventListener("click",()=>askConfirm(t("look_reset_q"),t("look_reset"),t("ed_cancel"),()=>{ ui.look=defaultLook(); uiChange(); renderSettings(); },true));
  v.appendChild(reset);
}
function lookPreview(){
  const c=shownColors(ui.look,lookMode()==="dark");
  const pv=el("div",{class:"lookprev","aria-hidden":"true"});
  pv.style.background=c.bg; pv.style.color=c.text;
  const btn=el("span",{class:"lpbtn",text:t("take")}); btn.style.background=c.taken; btn.style.color=c.bg;
  const tk=el("span",{class:"lptaken",text:"✓ 08:05"}); tk.style.color=c.taken; tk.style.borderColor=c.taken;
  pv.append(el("div",{class:"lpline"},[el("b",{text:"08:00"}),el("span",{text:AR()?"فيتامين د":"Vitamin D"}),tk]),
            el("div",{class:"lpline"},[el("b",{text:"20:30"}),el("span",{text:AR()?"ميتفورمين":"Metformin"}),btn]));
  return pv;
}
function renderColorsPage(v,list,row,go,uiChange){
  list.remove();
  v.appendChild(el("p",{class:"ed-intro",text:t(lookMode()==="dark"?"col_for_dark":"col_for_light")}));
  v.appendChild(lookPreview());
  v.appendChild(el("h3",{class:"grp",text:t("col_sets")}));
  const grid=el("div",{class:"palgrid",role:"radiogroup"});
  PALETTE_IDS.forEach(id=>{
    const c=Object.assign({}, shownColors({palette:id,colors:{light:{},dark:{}}},lookMode()==="dark"));
    const on=ui.look.palette===id;
    const b=el("button",{type:"button",class:"palbtn",role:"radio","aria-checked":String(on)});
    const sw=el("span",{class:"palsw"}); sw.style.background=c.bg;
    ["main","taken","text"].forEach(k=>{ const d=el("i"); d.style.background=c[k]; sw.appendChild(d); });
    b.append(sw,el("span",{text:t("pal_"+id)}));
    b.addEventListener("click",()=>{ ui.look.palette=id; ui.look.colors={light:{},dark:{}}; uiChange(); renderSettings(); });
    grid.appendChild(b);
  });
  v.appendChild(grid);
  v.appendChild(el("h3",{class:"grp",text:t("col_single")}));
  const l2=el("div",{class:"setlist"}); v.appendChild(l2);
  const c=shownColors(ui.look,lookMode()==="dark");
  COLOR_KEYS.forEach(k=>{
    const changed=!!ui.look.colors[lookMode()][k];
    const chip=el("span",{class:"colchip"}); chip.style.background=c[k];
    const b=el("button",{type:"button",class:"setrow"},[el("span",{class:"sl"},[el("span",{text:t("colk_"+k)}),el("small",{text:t("colk_"+k+"_d")+(changed?" · "+t("pal_changed"):"")})]),chip,el("span",{class:"chevr flipx","aria-hidden":"true",text:"›"})]);
    b.addEventListener("click",go("col_"+k)); l2.appendChild(b);
  });
  if(contrast(c.text,c.bg)<4.5) v.appendChild(el("p",{class:"warnmsg",text:t("col_lowcontrast")}));
}
function renderColorPicker(v,key,uiChange){
  const mode=lookMode(); const cur=shownColors(ui.look,mode==="dark")[key];
  v.appendChild(lookPreview());
  const set=x=>{ ui.look.colors[mode][key]=x; uiChange(); renderSettings(); };
  const grid=el("div",{class:"swgrid",role:"radiogroup","aria-label":t("colk_"+key)});
  SWATCHES.forEach(h=>{
    const b=el("button",{type:"button",class:"swbtn",role:"radio","aria-checked":String(h===cur),"aria-label":h}); b.style.background=h;
    b.addEventListener("click",()=>set(h)); grid.appendChild(b);
  });
  v.appendChild(grid);
  const inp=el("input",{type:"color",id:"colcustom"}); inp.value=cur;
  inp.addEventListener("change",()=>set(inp.value.toLowerCase()));
  v.appendChild(el("label",{class:"btn bigbtn colcustom",for:"colcustom"},[el("span",{text:t("col_custom")}),inp]));
  if(ui.look.colors[mode][key]){
    const r=el("button",{type:"button",class:"btn bigbtn",text:t("col_use_set")});
    r.addEventListener("click",()=>{ delete ui.look.colors[mode][key]; uiChange(); renderSettings(); });
    v.appendChild(r);
  }
  const other=key==="text"?"bg":key==="bg"?"text":"bg", c=shownColors(ui.look,mode==="dark");
  if(contrast(c[key],c[other])<(key==="text"||key==="bg"?4.5:3)) v.appendChild(el("p",{class:"warnmsg",text:t("col_lowcontrast")}));
}

function openLink(url){ if(NATIVE) DoseAlarm.openUrl({url}).catch(()=>{}); else window.open(url,"_blank"); }

/* ---------- Problem with an update ----------
   Android cannot go back to an older version by itself, so a problem is fixed by a new
   release with a higher number. The app remembers which version had the problem and,
   when a newer version runs, says once that the fix is installed. */
const ISSUES_URL="https://github.com/swaidi/jadwal/issues/new";
function reportProblem(){
  const ver=remindState.version||"?";
  askConfirm(t("rp_problem_q",{v:ver}),t("rp_problem_yes"),t("ed_cancel"),()=>{
    ui.reportedVersion=ver; persistUi(); renderSettings();
    askConfirm(t("rp_problem_next",{v:ver}),t("rp_problem_send"),t("close"),()=>openLink(ISSUES_URL+"?title="+encodeURIComponent("Problem in Jadwal "+ver)),true);
  });
}
const verNum=v=>String(v||"").split(".").map(x=>parseInt(x,10)||0).reduce((a,x)=>a*1000+x,0);
function checkFixInstalled(){
  const ver=remindState.version;
  if(!ui.reportedVersion||!ver||verNum(ver)<=verNum(ui.reportedVersion)) return;
  const old=ui.reportedVersion; delete ui.reportedVersion; persistUi();
  askConfirm(t("rp_fixed",{old,v:ver}),t("ok_btn"),null,()=>{},true);
}
// First start of a new version: keep a safety copy of the data before anything else.
async function safetyCopyOnUpdate(){
  const ver=remindState.version; if(!NATIVE||!ver||ui.lastVersion===ver) return;
  try{ if(plan.meds.length||Object.keys(logs).length) await DoseAlarm.makeSafetyCopy({data:JSON.stringify(snapshot()), audio:audioPaths()}); }catch(_){ return; }
  ui.lastVersion=ver; persistUi();
}

/* ---------- Android back button and edge swipe ----------
   One screen back each time; the Today tab leaves the app. */
function handleBack(){
  const modal=document.querySelector(".modal"); if(modal){ modal.remove(); return; }
  if(draft){ leaveEditor(); return; }
  if(settingsOpen){ settingsBack(); return; }
  if(backupOpen){ if(bk.step==="home"||bk.step==="busy") closeBackup(); else { bk.step="home"; bk.password=""; bk.data=null; bk.msg=""; renderBackup(); } return; }
  if(tab==="notes" && nv.step){ nv.step=null; renderNotes(); return; }
  if(tab!=="today"){ goTab("today"); return; }
  App.minimizeApp().catch(()=>{});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

/* ---------- Plan editor ---------- */
let draft=null, edErrors=[], confirmAction=null;

function el(tag,props,kids){const e=document.createElement(tag);if(props)for(const k in props){if(k==="text")e.textContent=props[k];else e.setAttribute(k,props[k]);}(kids||[]).forEach(c=>c&&e.appendChild(c));return e}
function textField(id,label,value,onInput,type,extraCls,placeholder,hint){
  const inp=el("input",{type:type||"text",id:id}); if(extraCls) inp.className=extraCls; inp.value=value==null?"":value;
  if(placeholder) inp.placeholder=placeholder;
  if(!type||type==="text") inp.dir="auto";
  inp.addEventListener("input",()=>onInput(inp.value)); inp.addEventListener("change",()=>onInput(inp.value));
  return el("div",{class:"field"},[el("label",{for:id,text:label}),inp,hint?el("small",{class:"fhint",text:hint}):null]);
}
function selectField(id,label,options,value,onChange){
  const s=el("select",{id:id}); options.forEach(([v,tx])=>{const o=el("option",{value:v,text:tx}); if(v===value)o.selected=true; s.appendChild(o)});
  s.addEventListener("change",()=>onChange(s.value));
  return el("div",{class:"field"},[el("label",{for:id,text:label}),s]);
}
function checkField(id,label,checked,onChange){
  const cb=el("input",{type:"checkbox",id:id}); cb.checked=!!checked; cb.addEventListener("change",()=>onChange(cb.checked));
  return el("label",{class:"check",for:id},[cb,document.createTextNode(label)]);
}

/* One medicine per screen. The whole plan is cloned so Save can validate it as before,
   but only the medicine being edited is shown. */
let edId=null, edStart="", edNew=false, edDays=false;
function openEditor(focusId){
  draft=clone(plan); edErrors=[]; confirmAction=null; edNew=false;
  if(!focusId){ const m=newMed(draft.meds); draft.meds.push(m); focusId=m.id; edNew=true; }
  edId=focusId;
  const m=draft.meds.find(x=>x.id===edId);
  edDays=!!(m && m.dayTimes && Object.keys(m.dayTimes).length);
  edStart=JSON.stringify(draft);
  showOnly("editView");
  renderEditor(); window.scrollTo(0,0);
  if(edNew) setTimeout(()=>{ const i=document.getElementById("ed-name"); if(i) i.focus(); },50);
}
const editorDirty = ()=>!!draft && JSON.stringify(draft)!==edStart;
function closeEditor(){ draft=null; edId=null; showOnly(homeView()); render(); }
// Back button, edge swipe or ‹ Back: ask before losing unsaved changes.
function leaveEditor(){
  if(!editorDirty()){ closeEditor(); return; }
  askConfirm(t("discard_q"),t("discard"),t("keep_editing"),closeEditor);
}
function addDraftMed(){ openEditor(); }

// A medicine with one dose step and a simple schedule uses the short form.
const isSimple = m=>!m.advanced && m.phases.length===1 && SHORT_PATTERNS.includes(m.phases[0].pattern);
function medSummary(m){
  const s=m.phases[m.phases.length-1]||{}; const dose=(s.doses||[])[0]||"";
  return [timeText(m), isSimple(m)?doseText(dose):(m.phases.length>1?t("ed_n_steps",{n:m.phases.length}):""), isSimple(m)?scheduleText(s):""].filter(Boolean).join(" · ");
}
// Extra fields for the "days of the week" and "cycle" patterns.
function scheduleFields(s,q){
  if(s.pattern==="weekdays"){
    if(!Array.isArray(s.days)) s.days=[];
    const wrap=el("div",{class:"field wdays"},[el("div",{class:"lbl",text:t("ed_days")})]);
    const row=el("div",{class:"daypick"});
    [0,1,2,3,4,5,6].forEach(i=>{
      const on=s.days.includes(i);
      const b=el("button",{type:"button",class:"daybtn","aria-pressed":String(on),text:wdName(i),title:wdName(i,"long")});
      b.addEventListener("click",()=>{ s.days=on?s.days.filter(x=>x!==i):s.days.concat(i).sort(); renderEditor(); });
      row.appendChild(b);
    });
    wrap.appendChild(row);
    wrap.appendChild(el("small",{class:"fhint",text:t("hint_days")}));
    return [wrap];
  }
  if(s.pattern==="cycle"){
    if(s.on==null) s.on=1; if(s.off==null) s.off=1;
    return [el("div",{class:"grid2 cyc"},[
      textField(q+"on",t("ed_on"),s.on,x=>s.on=x===""?"":Number(x),"number"),
      textField(q+"off",t("ed_off"),s.off,x=>s.off=x===""?"":Number(x),"number")]),
      el("small",{class:"fhint",text:t("hint_cycle")})];
  }
  return [];
}
function setPattern(s,x){
  s.pattern=x;
  if(x==="alternate"&&s.doses.length<2) s.doses.push("");
  if(x!=="alternate") s.doses=[s.doses[0]||""];
  if(x==="weekdays"&&!Array.isArray(s.days)) s.days=[new Date().getDay()];
  renderEditor();
}
function segmented(label,opts,value,onPick){
  const wrap=el("div",{class:"field"},[el("div",{class:"lbl",text:label})]);
  const row=el("div",{class:"seg",role:"radiogroup","aria-label":label});
  opts.forEach(([v,tx])=>{
    const b=el("button",{type:"button",class:"segbtn",role:"radio","aria-checked":String(v===value),text:tx});
    b.addEventListener("click",()=>onPick(v)); row.appendChild(b);
  });
  wrap.appendChild(row); return wrap;
}
// Seven rows, one per day; only days that differ from the main time are stored.
function dayTimesEl(m){
  const box=el("div",{class:"field daytimes"});
  const head=el("div",{class:"lbl dthead"},[el("span",{text:t("ed_daytimes")})]);
  const same=el("button",{type:"button",class:"linkbtn",text:t("ed_sametime")});
  same.addEventListener("click",()=>{ delete m.dayTimes; edDays=false; renderEditor(); });
  head.appendChild(same); box.appendChild(head);
  [0,1,2,3,4,5,6].forEach(i=>{
    const v=(m.dayTimes&&m.dayTimes[i])||m.time||"";
    const inp=el("input",{type:"time",id:"ed-dt"+i,"aria-label":wdName(i,"long")}); inp.value=v;
    inp.addEventListener("change",()=>{ m.dayTimes=m.dayTimes||{}; if(!m.time&&inp.value){ m.time=inp.value; renderEditor(); return; } if(!inp.value||inp.value===m.time) delete m.dayTimes[i]; else m.dayTimes[i]=inp.value; row.classList.toggle("diff",!!m.dayTimes[i]); });
    const row=el("label",{class:"dtrow"+((m.dayTimes&&m.dayTimes[i])?" diff":""),for:"ed-dt"+i},[el("span",{text:wdName(i,"long")}),inp]);
    box.appendChild(row);
  });
  return box;
}
function duplicateMed(src,list){
  const c=clone(src); c.id="m"+Date.now().toString(36)+Math.floor(Math.random()*1e3);
  c.name=(src.name||"")+" "+t("copy_suffix");
  list.push(c); return c;
}
function renderEditor(){
  const PATTERNS=PATTERN_IDS.map(p=>[p,t("pat_"+p)]), COLORS=COLOR_IDS.map(c=>[c,t("col_"+c)]);
  const v=$("editView"); v.textContent="";
  const mi=draft.meds.findIndex(x=>x.id===edId); const m=draft.meds[mi];
  if(!m){ closeEditor(); return; }
  const back=el("button",{type:"button",class:"backbtn"},[el("span",{class:"flipx",text:"‹"}),document.createTextNode(" "+t("back_plain"))]);
  back.addEventListener("click",leaveEditor);
  v.appendChild(el("div",{class:"edhead"},[back,el("h2",{text:t(edNew?"ed_newmed_title":"ed_edit_title")})]));
  const p="ed-";
  const body=el("div",{class:"edbody"});
  body.appendChild(textField(p+"name",t("ed_name"),m.name,x=>m.name=x,"text","",t("ph_name")));
  const s0=m.phases[0];
  if(isSimple(m)) body.appendChild(textField(p+"dose",t("ed_dose"),s0.doses[0],x=>s0.doses[0]=x,"text","",t("ph_dose")));
  // Time, or a time for each day of the week
  if(edDays){ body.appendChild(dayTimesEl(m)); }
  else{
    const tf=textField(p+"time",t("ed_time"),m.time,x=>m.time=x,"time");
    const more=el("button",{type:"button",class:"linkbtn",text:t("ed_to_daytimes")});
    more.addEventListener("click",()=>{ edDays=true; renderEditor(); });
    tf.appendChild(more); body.appendChild(tf);
  }
  if(isSimple(m)){
    body.appendChild(segmented(t("ed_how"),SHORT_PATTERNS.map(x=>[x,t("seg_"+x)]),s0.pattern,x=>setPattern(s0,x)));
    scheduleFields(s0,p).forEach(f=>body.appendChild(f));
    body.appendChild(el("div",{class:"grid2 dates"},[
      textField(p+"start",t("ed_start"),s0.start,x=>s0.start=x,"date"),
      textField(p+"end",t("ed_end"),s0.end,x=>s0.end=x,"date","","",t("hint_end"))]));
  }else{
    // Dose steps for tapers and alternate days
    const stepsBox=el("div",{class:"phases"});
    stepsBox.appendChild(el("div",{class:"lbl",text:t("ed_steps")}));
    stepsBox.appendChild(el("p",{class:"ed-intro",text:t("ed_steps_hint")}));
    m.phases.forEach((s,si)=>{
      const q=p+"p"+si+"-";
      const pb=el("div",{class:"phase"});
      const del=el("button",{type:"button",class:"btn small danger",text:t("ed_remove_step")});
      del.addEventListener("click",()=>{m.phases.splice(si,1); if(!m.phases.length) m.phases.push({start:ymd(new Date()),end:"",pattern:"daily",doses:[""],note:"",source:"reported"}); renderEditor()});
      pb.appendChild(el("div",{class:"phase-h"},[el("span",{text:t("ed_step",{n:si+1})}),m.phases.length>1?del:null]));
      const fields=[
        textField(q+"s",t("ed_from"),s.start,x=>s.start=x,"date"),
        textField(q+"e",t("ed_to"),s.end,x=>s.end=x,"date"),
        selectField(q+"pat",t("ed_pattern"),PATTERNS,s.pattern,x=>setPattern(s,x))
      ];
      if(s.pattern==="alternate"){
        fields.push(textField(q+"d0",t("ed_d0alt"),s.doses[0],x=>s.doses[0]=x,"text","",t("ph_dose")));
        fields.push(textField(q+"d1",t("ed_d1alt"),s.doses[1],x=>s.doses[1]=x,"text","",t("ph_dose2")));
      }else if(s.pattern==="confirm"){
        fields.push(textField(q+"d0",t("ed_dconfirm"),s.doses[0],x=>s.doses[0]=x));
      }else{
        fields.push(textField(q+"d0",t("ed_dose"),s.doses[0],x=>s.doses[0]=x,"text","",t("ph_dose")));
      }
      pb.appendChild(el("div",{class:"grid2"},fields));
      scheduleFields(s,q).forEach(f=>pb.appendChild(f));
      pb.appendChild(textField(q+"n",t("ed_note"),s.note,x=>s.note=x,"text","",t("ph_note")));
      stepsBox.appendChild(pb);
    });
    const addStep=el("button",{type:"button",class:"btn small",text:t("ed_add_step")});
    addStep.addEventListener("click",()=>{
      const last=m.phases[m.phases.length-1];
      let start=ymd(new Date()); if(last&&last.end){const d=parseYmd(last.end); if(d) start=ymd(addDays(d,1));}
      m.phases.push({start:start,end:"",pattern:"daily",doses:[""],note:"",source:"reported"}); renderEditor();
    });
    stepsBox.appendChild(addStep);
    body.appendChild(stepsBox);
  }

  // More options: instructions, alert, note (plus color, reminders and dose steps)
  const more=el("details",{class:"more"}); if(m._moreOpen) more.open=true;
  more.addEventListener("toggle",()=>{ m._moreOpen=more.open; });
  more.appendChild(el("summary",{},[el("span",{text:t("ed_more")}),el("small",{text:" · "+t("ed_more_sub")})]));
  const mb=el("div",{class:"edbody"}); more.appendChild(mb);
  mb.appendChild(textField(p+"ins",t("ed_ins"),m.instrNote,x=>m.instrNote=x,"text","",t("ph_ins")));
  const same=[["",t("same_as_settings")]];
  if(m.remind!==false) mb.appendChild(el("div",{class:"grid2"},[
    selectField(p+"snd",t("ed_med_sound"),same.concat(SOUND_IDS.map(x=>[x,t("snd_"+x)])),m.sound||"",x=>m.sound=x),
    selectField(p+"dsp",t("ed_med_display"),same.concat(DISPLAY_IDS.map(x=>[x,t("dsp_"+x)])),m.display||"",x=>m.display=x)]));
  const na=el("textarea",{id:p+"note",placeholder:t("ph_mednote")}); na.value=m.note||""; na.dir="auto";
  na.addEventListener("input",()=>{ m.note=na.value; });
  mb.appendChild(el("div",{class:"field"},[el("label",{for:p+"note",text:t("ed_mednote")}),na]));
  mb.appendChild(checkField(p+"rem",t("ed_remmed"),m.remind!==false,x=>{m.remind=x;renderEditor()}));
  mb.appendChild(selectField(p+"col",t("ed_color"),COLORS,m.color,x=>{m.color=x;renderEditor()}));
  if(isSimple(m)){
    const adv=el("button",{type:"button",class:"btn small",text:t("ed_to_steps")});
    adv.addEventListener("click",()=>{ m.advanced=true; renderEditor(); });
    mb.appendChild(el("div",{},[el("p",{class:"ed-intro",text:t("ed_to_steps_hint")}),adv]));
  }
  body.appendChild(more);

  // Duplicate and Remove
  const dup=el("button",{type:"button",class:"linkbtn strong",text:t("duplicate")});
  dup.addEventListener("click",()=>{ const c=duplicateMed(m,draft.meds); edId=c.id; edNew=true; renderEditor(); window.scrollTo(0,0); saved("dup_toast"); });
  const rm=el("button",{type:"button",class:"linkbtn danger",text:t("remove")});
  rm.addEventListener("click",()=>askConfirm(t("ed_remove_q",{name:tr(m.name)||t("ed_this_med")}),t("remove"),t("ed_keep"),()=>{
    draft.meds.splice(mi,1); savePlan(true);
  }));
  // A medicine that is not saved yet has nothing to copy or remove (Back discards it).
  if(plan.meds.some(x=>x.id===m.id)) body.appendChild(el("div",{class:"edlinks"},[dup,rm]));
  v.appendChild(body);

  if(edErrors.length){const ul=el("ul",{class:"err"}); edErrors.forEach(x=>ul.appendChild(el("li",{text:x}))); v.appendChild(ul)}
  const bar=el("div",{class:"bar"});
  const saveB=el("button",{type:"button",class:"btn primary bigbtn",text:t("ed_save")}); saveB.addEventListener("click",()=>savePlan());
  bar.append(saveB);
  v.appendChild(bar);
}

// Small in-app question with two buttons (used for discard and remove).
function askConfirm(q,yesText,noText,onYes,plain){
  const old=document.querySelector(".modal"); if(old) old.remove();
  const close=()=>m.remove();
  const yes=el("button",{type:"button",class:"btn "+(plain?"primary":"danger"),text:yesText}); yes.addEventListener("click",()=>{ close(); onYes(); });
  const no=noText?el("button",{type:"button",class:"btn",text:noText}):null; if(no) no.addEventListener("click",close);
  const m=el("div",{class:"modal",role:"dialog","aria-modal":"true"},[el("div",{class:"modalbox"},[el("p",{text:q}),el("div",{class:"row"},[no,yes])])]);
  m.addEventListener("click",e=>{ if(e.target===m) close(); });
  document.body.appendChild(m); (no||yes).focus();
}

// Duplicate or remove straight from the Medicines tab (⋯ menu on each card).
function medMenu(m){
  askChoice(medName(m),[
    [t("duplicate"),()=>{ openEditor(m.id); const c=duplicateMed(draft.meds.find(x=>x.id===m.id),draft.meds); edId=c.id; edNew=true; renderEditor(); saved("dup_toast"); }],
    [t("remove"),()=>askConfirm(t("ed_remove_q",{name:medName(m)}),t("remove"),t("ed_keep"),async()=>{
      plan.meds=plan.meds.filter(x=>x.id!==m.id); await persistPlan(); scheduleReminders(); render(); saved("removed_toast"); })]
  ]);
}
function askChoice(title,items){
  const old=document.querySelector(".modal"); if(old) old.remove();
  const close=()=>md.remove();
  const box=el("div",{class:"modalbox"},[el("p",{class:"mtitle2",text:title})]);
  items.forEach(([tx,fn],i)=>{ const b=el("button",{type:"button",class:"btn bigbtn"+(i===items.length-1?" danger":""),text:tx}); b.addEventListener("click",()=>{ close(); fn(); }); box.appendChild(b); });
  const c=el("button",{type:"button",class:"btn",text:t("ed_cancel")}); c.addEventListener("click",close); box.appendChild(c);
  const md=el("div",{class:"modal",role:"dialog","aria-modal":"true"},[box]);
  md.addEventListener("click",e=>{ if(e.target===md) close(); });
  document.body.appendChild(md);
}

function validate(p){
  const errs=[];
  if(!p.meds.length) errs.push(t("v_nomed"));
  p.meds.forEach((m,i)=>{
    const nm=tr(m.name.trim())||t("v_medn",{n:i+1});
    if(!m.name.trim()) errs.push(t("v_name",{m:nm}));
    if(m.remind!==false && p.reminders.enabled && !/^\d{2}:\d{2}$/.test(m.time||"")) errs.push(t("v_time",{m:nm}));
    if(!m.phases.length) errs.push(t("v_nosteps",{m:nm}));
    m.phases.forEach((ph,j)=>{
      const a=parseYmd(ph.start), b=ph.end?parseYmd(ph.end):null, n=j+1;
      if(!a) errs.push(isSimple(m)?t("v_start1",{m:nm}):t("v_start",{m:nm,n}));
      if(ph.end && !b) errs.push(t("v_endinv",{m:nm,n}));
      if(a&&b&&b<a) errs.push(t("v_endbefore",{m:nm,n}));
      if(ph.pattern!=="confirm" && !(ph.doses[0]||"").trim()) errs.push(isSimple(m)?t("v_dose1",{m:nm}):t("v_dose",{m:nm,n}));
      if(ph.pattern==="alternate" && !(ph.doses[1]||"").trim()) errs.push(t("v_dose2",{m:nm,n}));
      if(ph.pattern==="weekdays" && !(ph.days||[]).length) errs.push(t("v_days",{m:nm}));
      if(ph.pattern==="cycle"){ const on=Number(ph.on), off=Number(ph.off);
        if(!(Number.isInteger(on)&&on>=1&&on<=60&&Number.isInteger(off)&&off>=0&&off<=60)) errs.push(t("v_cycle",{m:nm})); }
    });
    for(let j=0;j<m.phases.length;j++)for(let k=j+1;k<m.phases.length;k++){
      const A=m.phases[j],B=m.phases[k];
      const as=parseYmd(A.start),ae=A.end?parseYmd(A.end):new Date(9e15),bs=parseYmd(B.start),be=B.end?parseYmd(B.end):new Date(9e15);
      if(as&&bs&&as<=be&&bs<=ae) errs.push(t("v_overlap",{m:nm,a:j+1,b:k+1}));
    }
  });
  return errs;
}

// The tracked period runs from the earliest start (or the earlier coverage, so old logs stay visible)
// to one year from today or the latest end date, whichever is later.
function autoCoverage(p){
  const today=atMidnight(new Date());
  let a=parseYmd(p.start)||today, b=addDays(today,365);
  p.meds.forEach(m=>m.phases.forEach(ph=>{ const s=parseYmd(ph.start), e=ph.end?parseYmd(ph.end):null; if(s&&s<a) a=s; if(e&&e>b) b=e; }));
  if(a>today) a=today;
  p.start=ymd(a); p.end=ymd(b);
}
async function savePlan(removing){
  draft.meds.forEach(m=>{m.name=m.name.trim();m.phases.sort((a,b)=>(a.start||"").localeCompare(b.start||"")); delete m._moreOpen; if(m.dayTimes&&!Object.keys(m.dayTimes).length) delete m.dayTimes;});
  edErrors=removing?[]:validate(draft);
  if(edErrors.length){ renderEditor(); const er=document.querySelector("#editView .err"); if(er) er.scrollIntoView({block:"center"}); return;}
  autoCoverage(draft);
  plan=clone(draft);
  await persistPlan();
  closeEditor(); saved(removing?"removed_toast":undefined);
  scheduleReminders();
}

/* ---------- My Notes: summary, timeline, filters, physician report ---------- */
let notesOpen=false;
const nv={period:"week", from:"", to:"", med:"all", action:"all", notesOnly:false, step:null, lang:null, busy:false, msg:""};
let audioEl=null, playingId=null;

function openNotes(){ goTab("notes"); }
function closeNotes(){ goTab("today"); }

function periodRange(){
  const today=atMidnight(new Date());
  let a,b=today;
  if(nv.period==="week") a=weekStart(today);
  else if(nv.period==="two") a=addDays(today,-13);
  else if(nv.period==="all") a=START();
  else { a=parseYmd(nv.from)||addDays(today,-6); b=parseYmd(nv.to)||today; }
  if(b<a){ const x=a; a=b; b=x; }
  return {a,b};
}
const inRange=(dk,a,b)=>{ const d=parseYmd(dk); return d && d>=a && d<=b; };
const medOk=(id,f)=>f==="all"||id===f;
const fmtDate=d=>d.toLocaleDateString(LOCALE(),{weekday:"short",day:"numeric",month:"short"});
const fmtDur=ms=>{ const s=Math.round((ms||0)/1000); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); };
const actionWord=a=>t({taken:"a_taken",skip:"a_skip",snooze:"a_snooze",note:"a_note"}[a]||"a_note");
const medById=id=>plan.meds.find(m=>m.id===id);

// Timeline: recorded events plus older log entries made before notes existed.
function timeline(a,b,medF){
  const items=events.filter(e=>inRange(e.date,a,b)&&medOk(e.med,medF)).map(e=>Object.assign({},e));
  for(const k in logs){
    const dk=k.slice(0,10), med=k.slice(11), L=logs[k];
    if(!inRange(dk,a,b)||!medOk(med,medF)) continue;
    const act=ACTION_OF[L.status];
    const at=(()=>{ const d=parseYmd(dk); if(/^\d{2}:\d{2}$/.test(L.time||"")){ const [h,m]=L.time.split(":").map(Number); d.setHours(h,m); } else d.setHours(23,59); return d.getTime(); })();
    const m=medById(med); const s=m?scheduled(m,parseYmd(dk)):null;
    if(act && !events.some(e=>e.key===k&&e.action===act))
      items.push({id:"log_"+k,key:k,date:dk,med,action:act,at,time:L.time||"",dose:s?s.text:"",note:L.note||"",source:"log"});
    else if(L.note)
      items.push({id:"lognote_"+k,key:k,date:dk,med,action:"note",at,time:L.time||"",dose:s?s.text:"",note:L.note,source:"log"});
  }
  return items.sort((x,y)=>y.at-x.at);
}

// "1 dose (2 presses)": English needs singular/plural; Arabic wording avoids number agreement.
function snoozeText(d,p){
  if(AR()) return t("sum_snooze_detail",{d,p});
  return (d===1?"1 dose":d+" doses")+" ("+(p===1?"1 press":p+" presses")+")";
}
function summary(a,b,medF){
  const now=new Date(), today=atMidnight(now), rows=[];
  const end=b<today?b:today;
  for(const m of sortedMeds()){
    if(!medOk(m.id,medF)) continue;
    const r={med:m,taken:0,skipped:0,open:0,snoozeDoses:0,snoozePress:0};
    for(let d=new Date(a); d<=end; d=addDays(d,1)){
      if(d<START()||d>END()) continue;
      const s=scheduled(m,d); if(!s||s.kind!=="dose") continue;
      const L=logs[ymd(d)+"_"+m.id];
      if(L&&L.status==="Taken") r.taken++;
      else if(L&&L.status==="Skipped") r.skipped++;
      else if(!(L&&L.status)){
        let due=true;
        if(ymd(d)===ymd(today) && /^\d{2}:\d{2}$/.test(timeOn(m,d))){ const [h,mi]=timeOn(m,d).split(":").map(Number); due=now.getHours()*60+now.getMinutes()>=h*60+mi; }
        if(due) r.open++;
      }
    }
    const sn=events.filter(e=>e.med===m.id&&e.action==="snooze"&&inRange(e.date,a,b));
    r.snoozePress=sn.length; r.snoozeDoses=new Set(sn.map(e=>e.key)).size;
    rows.push(r);
  }
  return rows;
}

function stopAudio(){ if(audioEl){ try{audioEl.pause();}catch(_){} } playingId=null; }
function toggleAudio(item,btn){
  if(playingId===item.id){ stopAudio(); btn.textContent=t("mn_play"); return; }
  stopAudio();
  document.querySelectorAll(".playbtn").forEach(b=>b.textContent=t("mn_play"));
  const src=NATIVE?Capacitor.convertFileSrc("file://"+item.audio):item.audio;
  audioEl=audioEl||new Audio();
  audioEl.src=src; audioEl.onended=()=>{ playingId=null; btn.textContent=t("mn_play"); };
  audioEl.onerror=()=>{ playingId=null; btn.textContent=t("mn_audio_missing"); };
  audioEl.play().then(()=>{ playingId=item.id; btn.textContent=t("mn_stop"); }).catch(()=>{ btn.textContent=t("mn_audio_missing"); });
}

function renderNotes(){
  const v=$("notesView"); v.textContent="";
  const head=el("div",{class:"nhead"});
  head.appendChild(el("h2",{text:t("mn_title"),style:"margin:0"}));
  if(nv.step){ const back=el("button",{type:"button",class:"btn",text:t("back")}); back.addEventListener("click",()=>{ nv.step=null; renderNotes(); }); head.appendChild(back); v.appendChild(head); renderShareStep(v); return; }
  const periods0=[["week","p_week"],["two","p_two"],["all","p_all"],["custom","p_custom"]].map(([k,l])=>[k,t(l)]);
  const ps=el("select",{id:"nf-period0","aria-label":t("mn_period")}); periods0.forEach(([k,l])=>{ const o=el("option",{value:k,text:l}); if(k===nv.period) o.selected=true; ps.appendChild(o); });
  ps.addEventListener("change",()=>{ nv.period=ps.value; if(nv.period==="custom"){ nv.showFilters=true; if(!nv.from){ nv.from=ymd(addDays(new Date(),-6)); nv.to=ymd(new Date()); } } renderNotes(); });
  const nf=(nv.med!=="all"?1:0)+(nv.action!=="all"?1:0)+(nv.notesOnly?1:0);
  const fb=el("button",{type:"button",class:"btn","aria-expanded":String(!!nv.showFilters),text:t("filter_btn")+(nf?" ("+nf+")":"")});
  fb.addEventListener("click",()=>{ nv.showFilters=!nv.showFilters; renderNotes(); });
  head.appendChild(el("div",{class:"row"},[ps,fb]));
  v.appendChild(head);

  // Filters, folded behind the Filter button
  const f=el("div",{class:"ed-med filters",style:"--c:var(--slate)"}); f.hidden=!nv.showFilters;
  const periods=[["week","p_week"],["two","p_two"],["all","p_all"],["custom","p_custom"]].map(([k,l])=>[k,t(l)]);
  const g=el("div",{class:"grid2"});
  g.appendChild(selectField("nf-med",t("mn_med"),[["all",t("mn_all_meds")]].concat(sortedMeds().map(m=>[m.id,medName(m)])),nv.med,x=>{nv.med=x;renderNotes();}));
  g.appendChild(selectField("nf-act",t("mn_action"),[["all",t("a_all")],["taken",t("a_taken")],["skip",t("a_skip")],["snooze",t("a_snooze")],["note",t("a_note")]],nv.action,x=>{nv.action=x;renderNotes();}));
  if(nv.period==="custom"){
    g.appendChild(textField("nf-from",t("mn_from"),nv.from,x=>{nv.from=x;},"date"));
    g.appendChild(textField("nf-to",t("mn_to"),nv.to,x=>{nv.to=x;},"date"));
    ["nf-from","nf-to"].forEach(id=>setTimeout(()=>{ const i=$(id); if(i) i.addEventListener("change",()=>renderNotes()); },0));
  }
  f.appendChild(g);
  f.appendChild(checkField("nf-notes",t("mn_notes_only"),nv.notesOnly,x=>{nv.notesOnly=x;renderNotes();}));
  v.appendChild(f);

  const {a,b}=periodRange();
  v.appendChild(el("p",{class:"sub",text:fmtShort(a)+" – "+fmtShort(b)}));

  // Share
  const share=el("button",{type:"button",class:"btn primary bigbtn",text:t("mn_share")});
  share.addEventListener("click",()=>{ nv.step="lang"; nv.msg=""; renderNotes(); window.scrollTo(0,0); });
  v.appendChild(share);
  if(nv.msg) v.appendChild(el("p",{class:"offline",text:nv.msg}));

  // Summary: one card per medicine
  const rows=summary(a,b,nv.med);
  const sl=el("div",{class:"sumlist"});
  rows.forEach(r=>{
    const tot=r.taken+r.skipped+r.open;
    const pc=x=>tot?Math.round(x/tot*100):0;
    const c=el("div",{class:"sumcard"});
    c.appendChild(el("div",{class:"sctop"},[dot(r.med),el("b",{text:medName(r.med)}),el("span",{class:"scn",text:tot?t("sum_of",{n:r.taken,total:tot}):"—"})]));
    c.appendChild(el("div",{class:"scbar"},[el("span",{class:"tk",style:"width:"+pc(r.taken)+"%"}),el("span",{class:"sk",style:"width:"+pc(r.skipped)+"%"})]));
    c.appendChild(el("div",{class:"scline",text:t("sum_line",{tk:r.taken,sk:r.skipped,op:r.open})+(r.snoozePress?" · "+t("sum_snoozed")+": "+snoozeText(r.snoozeDoses,r.snoozePress):"")}));
    sl.appendChild(c);
  });
  v.appendChild(sl);
  v.appendChild(el("p",{class:"foot",text:t("sum_note")}));

  // Questions for my doctor
  v.appendChild(el("h3",{class:"nsec"},[el("span",{text:t("q_title")}),el("span",{id:"questionsCount"})]));
  v.appendChild(el("div",{id:"questionsList"}));
  setTimeout(renderQuestions,0);

  // Timeline
  v.appendChild(el("h3",{text:t("mn_timeline"),class:"nsec"}));
  let items=timeline(a,b,nv.med);
  if(nv.action!=="all") items=items.filter(x=>x.action===nv.action);
  if(nv.notesOnly) items=items.filter(x=>x.note||x.audio);
  if(!items.length){ v.appendChild(el("p",{class:"foot",text:t("mn_empty")})); return; }
  const list=el("div",{class:"tl"});
  const shown=nv.tlShow||10, total=items.length;
  items=items.slice(0,shown);
  items.forEach(x=>{
    const m=medById(x.med);
    const card=el("article",{class:"tlcard"}); card.style.setProperty("--c",cvar(m&&m.color));
    const top=el("div",{class:"tltop"});
    top.append(el("span",{class:"tlwhen",text:fmtDate(parseYmd(x.date))+(x.time?" · "+x.time:"")}),el("span",{class:"badge act-"+x.action,text:actionWord(x.action)}));
    card.appendChild(top);
    card.appendChild(el("div",{class:"tlmed",text:(m?medName(m):x.med)+(x.dose?"  "+doseText(x.dose):"")}));
    if(x.note) card.appendChild(el("div",{class:"tlnote",text:x.note}));
    if(x.audio){
      const row=el("div",{class:"row"});
      const pb=el("button",{type:"button",class:"btn playbtn",text:playingId===x.id?t("mn_stop"):t("mn_play")});
      pb.addEventListener("click",()=>toggleAudio(x,pb));
      row.append(pb,el("span",{class:"foot",text:t("mn_voice",{d:fmtDur(x.audioMs)})}));
      card.appendChild(row);
    }
    if(x.source==="panel") card.appendChild(el("div",{class:"foot",text:t("mn_from_panel")}));
    list.appendChild(card);
  });
  v.appendChild(list);
  if(total>shown){ const mb=el("button",{type:"button",class:"btn",text:t("show_more",{n:total-shown})}); mb.addEventListener("click",()=>{ nv.tlShow=shown+20; renderNotes(); }); v.appendChild(mb); }
}

// One choice per screen: language, then (if there are voice notes) PDF or ZIP.
function renderShareStep(v){
  const {a,b}=periodRange();
  const box=el("div",{class:"ed-med stepbox",style:"--c:var(--slate)"});
  if(nv.busy){ box.appendChild(el("h3",{text:t("sh_making")})); v.appendChild(box); return; }
  const go=async(zip)=>{
    if(!NATIVE){ nv.step=null; nv.msg=t("sh_web"); renderNotes(); return; }
    nv.busy=true; renderNotes();
    try{
      const r=buildReport(nv.lang,a,b,nv.med,zip);
      await DoseAlarm.shareReport({blocks:r.blocks, rtl:nv.lang==="ar", zip, fileBase:r.fileBase, audio:r.audio, pageLabel:r.pageLabel, chooserTitle:r.chooser});
      nv.busy=false; nv.step=null; nv.msg=""; renderNotes(); saved("sh_ready");
    }catch(e){ nv.busy=false; nv.step=null; nv.msg=t("sh_fail",{e:(e&&e.message||e)}); renderNotes(); }
  };
  if(nv.step==="lang"){
    box.appendChild(el("h3",{text:t("sh_lang_q")}));
    [["en","sh_en"],["ar","sh_ar"]].forEach(([l,k])=>{
      const bt=el("button",{type:"button",class:"btn bigbtn",text:t(k)});
      bt.addEventListener("click",()=>{ nv.lang=l; const voice=timeline(a,b,nv.med).filter(x=>x.audio).length; if(voice){ nv.step="zip"; renderNotes(); } else go(false); });
      box.appendChild(bt);
    });
  }else if(nv.step==="zip"){
    const voice=timeline(a,b,nv.med).filter(x=>x.audio).length;
    box.appendChild(el("h3",{text:t("sh_zip_q")}));
    box.appendChild(el("p",{class:"ed-intro",text:t("sh_zip_hint",{n:voice})}));
    const p1=el("button",{type:"button",class:"btn bigbtn",text:t("sh_pdf_only")}); p1.addEventListener("click",()=>go(false));
    const p2=el("button",{type:"button",class:"btn bigbtn",text:t("sh_zip")}); p2.addEventListener("click",()=>go(true));
    box.append(p1,p2);
  }
  v.appendChild(box);
}

// Builds the report in the chosen language as simple blocks; the phone draws them into a PDF.
function buildReport(lang,a,b,medF,withAudio){
  const keep=ui.lang; ui.lang=lang;
  try{
    const B=[]; const add=(t_,text,extra)=>B.push(Object.assign({t:t_,text},extra||{}));
    const now=new Date();
    add("h1",t("rp_title"));
    add("p",t("rp_period",{a:fmtShort(a),b:fmtShort(b)}),{bold:true});
    add("small",t("rp_created",{d:fmtShort(now)+" "+hhmm(now)}));
    add("small",t("rp_disclaimer"));

    add("h2",t("rp_meds"));
    for(const m of sortedMeds()){
      if(!medOk(m.id,medF)) continue;
      const head=medName(m)+(m.time?" · "+t("rp_time",{t:timeText(m)}):"");
      add("p",head,{bold:true});
      for(const ph of m.phases){
        const ps=parseYmd(ph.start), pe=ph.end?parseYmd(ph.end):null;
        if(!ps || ps>b || (pe && pe<a)) continue;
        const range=fmtShort(ps)+" – "+(pe?fmtShort(pe):t("rp_ongoing"));
        let what;
        if(ph.pattern==="confirm") what=t("rp_confirm");
        else if(ph.pattern==="alternate") what=t("rp_alt",{a:doseText((ph.doses[0]||"").trim())||"?",b:isNoDose(ph.doses[1])?t("no_dose"):doseText((ph.doses[1]||"").trim())});
        else if(ph.pattern==="weekdays"||ph.pattern==="cycle") what=doseText((ph.doses[0]||"").trim())+" — "+scheduleText(ph);
        else what=t("rp_daily",{d:doseText((ph.doses[0]||"").trim())});
        const src=ph.pattern==="confirm"?"unconfirmed":(ph.source||"reported");
        add("li",range+": "+what+" — "+t("rp_src_"+src)+(ph.note?". "+tr(ph.note):""));
      }
      if(m.instrNote) add("li",t("tag_rep")+": "+tr(m.instrNote));
      if(m.note) add("li",t("tag_note")+": "+tr(m.note).replace(/\n/g,". "));
    }

    add("h2",t("rp_summary"));
    const rows=summary(a,b,medF);
    add("table","",{cols:[t("sum_med"),t("sum_taken"),t("sum_skipped"),t("sum_snoozed"),t("sum_open")],widths:[.34,.14,.14,.24,.14],
      rows:rows.map(r=>[medName(r.med),String(r.taken),String(r.skipped),r.snoozePress?snoozeText(r.snoozeDoses,r.snoozePress):"0",String(r.open)])});
    add("small",t("sum_note"));

    add("h2",t("rp_notes"));
    const items=timeline(a,b,medF).sort((x,y)=>x.at-y.at);
    const audio=[];
    if(!items.length) add("p",t("rp_no_entries"));
    else add("table","",{cols:[t("rp_col_when"),t("rp_col_med"),t("rp_col_dose"),t("rp_col_action"),t("rp_col_note")],widths:[.19,.17,.12,.12,.40],
      rows:items.map(x=>{
        const m=medById(x.med);
        let note=x.note||"";
        if(x.audio){
          const name=x.date+"_"+(x.time||"").replace(":","")+"_"+x.med+"_"+(audio.length+1)+".m4a";
          if(withAudio) audio.push({path:x.audio,name});
          const v=t("rp_voice",{d:fmtDur(x.audioMs)})+" — "+(withAudio?t("rp_file",{f:name}):t("rp_not_attached"));
          note=note?note+"\n"+v:v;
        }
        return [fmtShort(parseYmd(x.date))+(x.time?" "+x.time:""),m?medName(m):x.med,x.dose?doseText(x.dose):"",actionWord(x.action),note];
      })});

    if(questions.length){
      add("h2",t("rp_questions"));
      questions.forEach(q=>add("li",q));
    }
    add("small",t("rp_footer"));

    return {blocks:B, audio, fileBase:"Jadwal-Report_"+ymd(a)+"_to_"+ymd(b), pageLabel:t("rp_page"), chooser:t("sh_chooser")};
  } finally { ui.lang=keep; }
}

/* ---------- Backup and restore ---------- */
let backupOpen=false, lastBackup=null;
const bk={step:"home", password:"", data:null, msg:"", msgBad:false, safety:null, busyKey:""};
const BACKUP_REMIND_DAYS=14;

function snapshot(){
  // "med-tracker-backup" is the backup format id (kept so older backups still restore).
  return {format:"med-tracker-backup", version:1, created:new Date().toISOString(), appVersion:remindState.version||"",
    data:{plan, planIsCustom:true, logs, events, ui, questions}};
}
const audioPaths=()=>Array.from(new Set(events.filter(e=>e.audio).map(e=>e.audio)));
function backupSummary(b){
  const d=(b&&b.data)||{}, ev=Array.isArray(d.events)?d.events:[], lg=d.logs||{};
  const p=d.plan||{meds:[]};
  return {created:b.created?new Date(b.created):null, meds:(p.meds||[]).length, logs:Object.keys(lg).length,
    notes:ev.filter(e=>e.note||e.audio).length+Object.values(lg).filter(l=>l&&l.note).length, voice:ev.filter(e=>e.audio).length};
}
// Replaces all app data with a backup. Voice-note paths are pointed at this phone's notes folder.
async function applyBackup(b, notesDir){
  const d=b.data||{};
  const base=p=>String(p).split("/").pop();
  plan=d.plan&&Array.isArray(d.plan.meds)?d.plan:makeEmptyPlan();
  plan.reminders=Object.assign({...DEFAULT_REMINDERS},plan.reminders||{});
  questions=Array.isArray(d.questions)?d.questions.filter(x=>typeof x==="string"):[];
  migratePlan(plan,questions);
  logs=d.logs&&typeof d.logs==="object"?d.logs:{};
  events=(Array.isArray(d.events)?d.events:[]).map(e=>e.audio&&notesDir?Object.assign({},e,{audio:notesDir+"/"+base(e.audio)}):e);
  if(d.ui){ ui.lang=d.ui.lang==="ar"?"ar":"en"; ui.elderly=!!d.ui.elderly; if(THEME_IDS.includes(d.ui.theme)) ui.theme=d.ui.theme; }
  await Preferences.set({key:"logs",value:JSON.stringify(logs)});
  await Preferences.set({key:"events",value:JSON.stringify(events)});
  await Preferences.set({key:"ui",value:JSON.stringify(ui)});
  await Preferences.set({key:"questions",value:JSON.stringify(questions)});
  await Preferences.set({key:"plan",value:JSON.stringify(plan)});
  selected=null;
}

async function loadBackupInfo(){
  try{ const v=await Preferences.get({key:"lastBackup"}); lastBackup=v.value?new Date(v.value):null; }catch(_){}
}
function renderBackupNotice(){
  const n=$("backupNotice"); if(!n) return; n.textContent="";
  const days=lastBackup?Math.floor((Date.now()-lastBackup.getTime())/DAY):null;
  if(!NATIVE || backupOpen || notesOpen || draft || (days!==null && days<BACKUP_REMIND_DAYS)){ n.hidden=true; return; }
  n.hidden=false;
  n.appendChild(el("span",{text:days===null?t("bk_none_yet"):t("bk_days_ago",{n:days})}));
  const b=el("button",{type:"button",class:"btn",text:t("bk_create")});
  b.addEventListener("click",()=>{ openBackup(); bk.step="pw"; renderBackup(); });
  n.appendChild(b);
}

function openBackup(){
  backupOpen=true; bk.step="home"; bk.msg=""; bk.password=""; bk.data=null;
  showOnly("backupView");
  refreshSafety().then(renderBackup); renderBackup(); window.scrollTo(0,0);
}
function closeBackup(){
  backupOpen=false; bk.password=""; bk.data=null;
  if(settingsToBackup){ settingsToBackup=false; render(); openSettings(); return; }
  showOnly(homeView()); render();
}
async function refreshSafety(){ if(!NATIVE) return; try{ const r=await DoseAlarm.safetyCopyInfo(); bk.safety=r.exists?new Date(r.time):null; }catch(_){ bk.safety=null; } }
function bkMsg(key,bad,vars){ bk.msg=t(key,vars); bk.msgBad=!!bad; }

function renderBackup(){
  const v=$("backupView"); v.textContent="";
  const head=el("div",{class:"nhead"});
  const back=el("button",{type:"button",class:"btn",text:t("back")});
  back.addEventListener("click",()=>{ if(bk.step==="home"||bk.step==="busy") closeBackup(); else { bk.step="home"; bk.password=""; bk.data=null; bk.msg=""; renderBackup(); } });
  head.append(el("h2",{text:t("bk_title"),style:"margin:0"}),back);
  v.appendChild(head);
  const box=el("div",{class:"ed-med stepbox",style:"--c:var(--slate)"});
  const big=(label,fn,cls)=>{ const b=el("button",{type:"button",class:"btn bigbtn"+(cls?" "+cls:""),text:label}); b.addEventListener("click",fn); box.appendChild(b); return b; };
  const para=(txt,cls)=>box.appendChild(el("p",{class:cls||"ed-intro",text:txt}));
  if(bk.msg){ const m=el("p",{class:bk.msgBad?"err":"okmsg",text:bk.msg}); v.appendChild(m); }

  if(!NATIVE && bk.step!=="home"){ bk.step="home"; }
  switch(bk.step){
    case "busy":
      box.appendChild(el("h3",{text:t(bk.busyKey||"bk_working")}));
      break;
    case "home":
      box.appendChild(el("h3",{text:lastBackup?t("bk_last",{d:fmtShort(lastBackup)}):t("bk_none_yet")}));
      para(t("bk_explain"));
      if(!NATIVE){ para(t("bk_web")); break; }
      big(t("bk_create"),()=>{ bk.msg=""; bk.step="pw"; renderBackup(); },"primary");
      big(t("bk_restore"),startRestore);
      if(bk.safety) big(t("bk_undo",{d:fmtShort(bk.safety)}),()=>{ bk.msg=""; bk.step="undo_confirm"; renderBackup(); });
      break;
    case "pw":
      box.appendChild(el("h3",{text:t("bk_pw_q")}));
      para(t("bk_pw_hint"));
      big(t("bk_use_pw"),()=>{ bk.step="setpw"; renderBackup(); });
      big(t("bk_no_pw"),()=>{ bk.password=""; bk.step="dest"; renderBackup(); });
      break;
    case "setpw": {
      box.appendChild(el("h3",{text:t("bk_setpw")}));
      para(t("bk_pw_warn"),"warnline");
      const p1=textField("bk-p1",t("bk_pw1"),"",()=>{},"password"); const p2=textField("bk-p2",t("bk_pw2"),"",()=>{},"password");
      box.append(p1,p2);
      box.appendChild(checkField("bk-show",t("bk_show"),false,x=>{ ["bk-p1","bk-p2"].forEach(id=>{ $(id).type=x?"text":"password"; }); }));
      big(t("bk_continue"),()=>{
        const a=$("bk-p1").value, b2=$("bk-p2").value;
        if(a.length<6){ bkMsg("bk_pw_short",true); renderBackup(); return; }
        if(a!==b2){ bkMsg("bk_pw_mismatch",true); renderBackup(); return; }
        bk.password=a; bk.msg=""; bk.step="dest"; renderBackup();
      },"primary");
      break;
    }
    case "dest":
      box.appendChild(el("h3",{text:t("bk_dest_q")}));
      para(bk.password?t("bk_dest_pw"):t("bk_dest_nopw"));
      big(t("bk_save_phone"),()=>createBackup("save"));
      big(t("bk_share"),()=>createBackup("share"));
      break;
    case "restore_pw": {
      box.appendChild(el("h3",{text:t("bk_enter_pw")}));
      const p=textField("bk-rp",t("bk_pw1"),"",()=>{},"password"); box.appendChild(p);
      big(t("bk_open"),()=>openPicked($("bk-rp").value),"primary");
      break;
    }
    case "restore_confirm": {
      const s=backupSummary(bk.data);
      box.appendChild(el("h3",{text:t("bk_contains")}));
      const ul=el("ul",{class:"bklist"});
      [s.created?t("bk_s_created",{d:fmtShort(s.created)+" "+hhmm(s.created)}):null, t("bk_s_meds",{n:s.meds}), t("bk_s_logs",{n:s.logs}), t("bk_s_notes",{n:s.notes}), t("bk_s_voice",{n:s.voice})]
        .filter(Boolean).forEach(x=>ul.appendChild(el("li",{text:x})));
      box.appendChild(ul);
      para(t("bk_replace_warn"),"warnline");
      big(t("bk_replace"),()=>doRestore(true),"dangerbig");
      big(t("bk_cancel"),()=>{ bk.data=null; bk.step="home"; renderBackup(); });
      break;
    }
    case "undo_confirm":
      box.appendChild(el("h3",{text:t("bk_undo_q")}));
      para(t("bk_undo_hint",{d:bk.safety?fmtShort(bk.safety):""}));
      big(t("bk_undo_yes"),undoRestore,"dangerbig");
      big(t("bk_cancel"),()=>{ bk.step="home"; renderBackup(); });
      break;
  }
  v.appendChild(box);
}

async function createBackup(dest){
  await takeNativeActions();
  bk.busyKey="bk_making"; bk.step="busy"; renderBackup();
  const now=new Date();
  try{
    const r=await DoseAlarm.createBackup({data:JSON.stringify(snapshot()), audio:audioPaths(), password:bk.password, dest,
      fileName:"Jadwal-backup-"+ymd(now)+"_"+hhmm(now).replace(":","")+".jadwal", chooserTitle:t("bk_share_title")});
    bk.password=""; bk.step="home";
    if(r && r.ok){
      lastBackup=now; await Preferences.set({key:"lastBackup",value:now.toISOString()});
      bkMsg(dest==="save"?"bk_saved":"bk_shared"); saved(dest==="save"?"bk_saved":"bk_shared");
    }else bkMsg("bk_cancelled");
  }catch(e){ bk.password=""; bk.step="home"; bkMsg("bk_fail",true,{e:(e&&e.message||e)}); }
  renderBackup();
}

async function startRestore(){
  bk.msg="";
  try{
    const r=await DoseAlarm.pickBackup();
    if(!r || !r.picked){ renderBackup(); return; }
    if(r.encrypted){ bk.step="restore_pw"; renderBackup(); return; }
    await openPicked("");
  }catch(e){ bk.step="home"; bkMsg(e&&e.code==="not_backup"?"bk_not_backup":"bk_fail",true,{e:(e&&e.message||e)}); renderBackup(); }
}

async function openPicked(password){
  bk.busyKey="bk_opening"; bk.step="busy"; renderBackup();
  try{
    const r=await DoseAlarm.openBackup({password});
    const b=JSON.parse(r.data);
    if(!b || b.format!=="med-tracker-backup" || !b.data) throw {code:"not_backup"};
    bk.data=b; bk.msg=""; bk.step="restore_confirm";
  }catch(e){
    if(e&&e.code==="wrong_password"){ bk.step="restore_pw"; bkMsg("bk_wrong_pw",true); }
    else { bk.step="home"; bkMsg(e&&e.code==="not_backup"?"bk_not_backup":"bk_fail",true,{e:(e&&e.message||e)}); }
  }
  renderBackup();
}

async function doRestore(withSafety){
  const b=bk.data; if(!b) return;
  bk.busyKey="bk_restoring"; bk.step="busy"; renderBackup();
  try{
    await takeNativeActions();
    if(withSafety) await DoseAlarm.makeSafetyCopy({data:JSON.stringify(snapshot()), audio:audioPaths()});
    const fin=await DoseAlarm.finishRestore();
    await applyBackup(b, fin.notesDir);
    bk.data=null; bk.step="home"; await refreshSafety();
    bkMsg("bk_restored"); saved("bk_restored");
    scheduleReminders();
  }catch(e){ bk.step="home"; bkMsg("bk_fail",true,{e:(e&&e.message||e)}); }
  render(); if(backupOpen){ showOnly("backupView"); renderBackup(); }
}

async function undoRestore(){
  bk.busyKey="bk_restoring"; bk.step="busy"; renderBackup();
  try{
    await DoseAlarm.useSafetyCopy();
    const r=await DoseAlarm.openBackup({password:""});
    bk.data=JSON.parse(r.data);
    await doRestore(false);
  }catch(e){ bk.step="home"; bkMsg("bk_fail",true,{e:(e&&e.message||e)}); renderBackup(); }
}

/* ---------- Start ---------- */
async function start(){
  $("settingsBtn").addEventListener("click",openSettings);
  document.querySelectorAll("#tabbar button").forEach(b=>b.addEventListener("click",()=>goTab(b.dataset.tab)));
  $("prevDay").addEventListener("click",()=>{selected=clampDate(addDays(selected,-1));render()});
  $("nextDay").addEventListener("click",()=>{selected=clampDate(addDays(selected,1));render()});
  $("dayBtn").addEventListener("click",()=>{selected=clampDate(new Date());render()});

  await loadState();
  await loadBackupInfo();
  await setupNotifications();
  if(NATIVE){
    try{ const p=await LocalNotifications.checkPermissions(); if(p.display!=="granted") await LocalNotifications.requestPermissions(); }catch(_){}
  }
  await refreshPermissions();
  await takeNativeActions();
  await safetyCopyOnUpdate();
  initScrollHandle();
  if(window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{ if(ui.theme==="auto"){ applyTheme(); if(settingsOpen) renderSettings(); } });
  showOnly("trackView");
  render();
  scheduleReminders();
  checkFixInstalled();

  if(NATIVE){
    App.addListener("backButton",handleBack);
    App.addListener("resume",()=>{ scrollToNext=true; });
    App.addListener("resume", async ()=>{
      await refreshPermissions();
      await takeNativeActions();
      if(!draft && !backupOpen && !settingsOpen){ selected=clampDate(new Date()); render(); }
      else if(settingsOpen) renderSettings();
      scheduleReminders();
    });
  }
  setInterval(()=>{ if(!draft && isToday(selected) && !(document.activeElement && document.activeElement.matches("textarea,input"))) renderSlots(); },60000);
}
if(!NATIVE) window.__medtest={buildReminderList,applyAction,buildReport:(...a)=>buildReport(...a),snapshot:()=>snapshot(),applyBackup:(b,d)=>applyBackup(b,d),backupSummary:b=>backupSummary(b),get plan(){return plan},get logs(){return logs},get events(){return events},get ui(){return ui}};
start();
