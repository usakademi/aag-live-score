"use strict";
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search), keys=new URLSearchParams(location.hash.slice(1));
const overlay=params.get("overlay")==="1", demo=params.get("demo")==="1";
const config=window.AAG_CONFIG||{};
const configured=/^https:\/\/[^/]+/.test(config.supabaseUrl||"")&&!!config.supabaseKey&&!config.supabaseKey.startsWith("sb_secret_");
const defaults={homeName:"Barbarosspor",awayName:"Rakip Takım",homeShort:"BAR",awayShort:"RAK",homeColor:"#1751ae",awayColor:"#ae292f",homeLogo:"",awayLogo:"",homeScore:0,awayScore:0,homeYellow:0,awayYellow:0,homeRed:0,awayRed:0,elapsed:0,startedAt:null,period:"1",halfMinutes:30,sponsor:"",sponsorLogo:"",theme:"classic",showCards:true,goalAnimation:true,lastGoal:0,lastGoalTeam:""};
let state=null, revision=0, timeOffset=0, readKey=keys.get("view"), writeKey=keys.get("control"), local=demo, busy=false, polling=false, ready=false;
const now=()=>Math.round(Date.now()+timeOffset);
const clock=(s=state,t=now())=>Math.max(0,Math.floor(s.elapsed+(s.startedAt!==null?Math.max(0,t-s.startedAt)/1000:0)));
const format=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const periodText=p=>({"1":"1. DEVRE","2":"2. DEVRE",HT:"DEVRE ARASI",FT:"MAÇ SONU"})[p]||"";
const clone=s=>JSON.parse(JSON.stringify(s));
const storageKey="aag-live-score-demo-v1";
const trim=(s,n)=>String(s||"").trim().slice(0,n);
function safeUrl(s){try{let u=new URL(s);return u.protocol==="https:"?u.href:""}catch{return ""}}
function toast(msg){const e=$("message");e.textContent=msg;clearTimeout(toast.t);toast.t=setTimeout(()=>e.textContent="",3600)}
function conn(ok,label){const el=$("connection");el.className="status "+(ok?"online":"offline");el.textContent=label}
function url(kind){const u=new URL(location.pathname,location.origin);if(local)u.searchParams.set("demo","1");if(kind==="view")u.searchParams.set("overlay","1");if(!local){let h=new URLSearchParams();h.set("view",readKey);if(kind==="remote")h.set("control",writeKey);u.hash=h.toString()}return u.href}
async function rpc(name,body){if(!configured)throw Error("Supabase bağlantısı ayarlanmamış.");const start=Date.now();const headers={"apikey":config.supabaseKey,"Content-Type":"application/json"};if(config.supabaseKey.startsWith("eyJ"))headers.Authorization="Bearer "+config.supabaseKey;const res=await fetch(config.supabaseUrl.replace(/\/$/,"")+"/rest/v1/rpc/"+name,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store",referrerPolicy:"no-referrer"});const out=await res.json().catch(()=>null);if(!res.ok)throw Error(out?.message||"Sunucu bağlantısı başarısız.");if(Number.isFinite(out?.server_time))timeOffset=out.server_time-(start+Date.now())/2;return out}
function accept(data){if(!data?.state||!Number.isInteger(data.revision))throw Error("Maç bulunamadı.");if(state&&data.revision<revision)return;if(data.revision!==revision||!state){state={...defaults,...data.state};revision=data.revision;render()}else tick()}
function localRead(){try{return JSON.parse(localStorage.getItem(storageKey))||{state:clone(defaults),revision:0}}catch{return {state:clone(defaults),revision:0}}}
function localSave(s){let d=localRead();d={state:s,revision:d.revision+1};localStorage.setItem(storageKey,JSON.stringify(d));return d}
async function refresh(){if(polling||busy||(!local&&!readKey))return;polling=true;try{let d=local?localRead():await rpc("aag_read_match",{p_view:readKey});accept(d);if(!overlay)conn(true,local?"DEMO":"BAĞLI");if(!ready&&!overlay){ready=true;showMatch()}}catch(e){if(!overlay){conn(false,"BAĞLANTI YOK");if(!ready)$("setup-message").textContent=e.message}}finally{polling=false}}
async function mutate(fn){if(!state||busy)return;busy=true;try{let current=local?localRead():await rpc("aag_read_match",{p_view:readKey});let s={...defaults,...current.state};fn(s);let data=local?localSave(s):await rpc("aag_update_match",{p_control:writeKey,p_revision:current.revision,p_state:s});accept(data);conn(true,local?"DEMO":"BAĞLI")}catch(e){toast(e.message+" Tekrar deneyin.");conn(false,"GÜNCELLENEMEDİ")}finally{busy=false}}
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function contrast(hex){const n=/^#[0-9a-f]{6}$/i.test(hex)?hex.slice(1):"000000";let a=[0,2,4].map(i=>parseInt(n.slice(i,i+2),16));return a[0]*.299+a[1]*.587+a[2]*.114>155?"#111923":"#ffffff"}
function team(s,side){
  const e=node("div","board-team board-team-"+side);
  e.style.setProperty("--team",s[side+"Color"]);
  const short=s[side+"Short"], crest=node("div","board-crest");
  crest.append(node("span","board-crest-initials",short.slice(0,3)));
  crest.setAttribute("aria-hidden","true");
  const u=safeUrl(s[side+"Logo"]);
  if(u){
    const img=node("img","board-crest-image");
    img.alt="";img.referrerPolicy="no-referrer";
    img.onload=()=>crest.classList.add("has-logo");
    img.onerror=()=>{img.remove();crest.classList.remove("has-logo")};
    crest.append(img);img.src=u;
  }
  e.append(crest,node("span","board-team-name",short));
  e.title=s[side+"Name"];return e;
}
function renderBoard(target,s){
  const b=node("div","board "+s.theme),r=node("div","board-row");
  const time=node("div","board-time");
  time.append(node("span","board-period",periodText(s.period)),node("span","board-clock",format(clock(s))));
  const score=node("div","board-score");
  score.append(node("span","score-number",s.homeScore),node("span","score-separator","–"),node("span","score-number",s.awayScore));
  r.append(time,team(s,"home"),score,team(s,"away"));b.append(r);
  const m=node("div","board-meta"),brand=node("span","board-brand");
  brand.append(node("strong","board-brand-mark","AAG"),node("span","board-brand-text","LIVE SCORE"));m.append(brand);
  if(s.showCards){
    for(const side of ["home","away"]){
      if(s[side+"Yellow"]||s[side+"Red"]){
        const cards=node("span","board-card-group");
        cards.append(node("span","",s[side+"Short"]));
        if(s[side+"Yellow"])cards.append(node("i","yellow-card"),node("span","",s[side+"Yellow"]));
        if(s[side+"Red"])cards.append(node("i","red-card"),node("span","",s[side+"Red"]));
        m.append(cards);
      }
    }
  }
  const u=safeUrl(s.sponsorLogo);
  if(s.sponsor||u){
    const sponsor=node("span","board-sponsor");
    if(u){const img=node("img");img.alt="";img.referrerPolicy="no-referrer";img.onerror=()=>img.remove();img.src=u;sponsor.append(img)}
    if(s.sponsor)sponsor.append(node("span","board-sponsor-name",s.sponsor));
    m.append(sponsor);
  }
  b.append(m);
  if(s.goalAnimation&&s.lastGoal&&now()-s.lastGoal<4500&&["home","away"].includes(s.lastGoalTeam)){
    const goal=node("div","goal-flash");goal.append(node("strong","","GOOOL!"),node("span","",s[s.lastGoalTeam+"Name"]));b.append(goal);
  }
  target.replaceChildren(b);
}
function tick(){if(!state)return;let t=format(clock());for(const b of document.querySelectorAll(".board-clock"))b.textContent=t;if(!overlay)$("timer").textContent=t;if(state.lastGoal&&now()-state.lastGoal>=4500)document.querySelectorAll(".goal-flash").forEach(e=>e.remove())}
function render(){if(!state)return;if(overlay){renderBoard($("overlay"),state);return}renderBoard($("preview-score"),state);$("timer").textContent=format(clock());$("period-label").textContent=periodText(state.period);for(const side of ["home","away"]){$(side+"-name").textContent=state[side+"Name"];$(side+"-score").textContent=state[side+"Score"];$(side+"-accent").style.background=state[side+"Color"];$(side+"-yellow").textContent=state[side+"Yellow"];$(side+"-red").textContent=state[side+"Red"]}document.querySelectorAll("[data-period]").forEach(e=>e.classList.toggle("active",e.dataset.period===state.period));$("start").disabled=state.startedAt!==null||["HT","FT"].includes(state.period);$("pause").disabled=state.startedAt===null}
function fillSettings(){for(const e of $("settings").elements){if(!(e.name in state))continue;if(e.type==="checkbox")e.checked=state[e.name];else e.value=state[e.name]}}
function showMatch(){$("setup").classList.add("hidden");$("match").classList.remove("hidden");$("demo-banner").classList.toggle("hidden",!local);$("view-link").value=url("view");$("remote-link").value=url("remote");fillSettings();render()}
function setElapsed(s,value){s.elapsed=Math.max(0,value);if(s.startedAt!==null)s.startedAt=now()}
function start(){mutate(s=>{if(s.startedAt===null&&!["HT","FT"].includes(s.period))s.startedAt=now()})}
function pause(){mutate(s=>{s.elapsed=clock(s);s.startedAt=null})}
async function copy(id){const e=$(id);try{await navigator.clipboard.writeText(e.value);toast("Bağlantı kopyalandı.")}catch{e.select();toast("Bağlantıyı seçip kopyalayın.")}}
function openDemo(){location.href="?demo=1"}
function handlers(){
 $("demo").onclick=openDemo;
 $("create").onclick=async()=>{const code=$("setup-code").value.trim();if(!code){$("setup-message").textContent="Maç oluşturma kodunu girin.";return}if(!configured){$("setup-message").textContent="Önce config.js dosyasını ayarlayın veya demoyu açın.";return}$("create").disabled=true;try{let d=await rpc("aag_create_match",{p_setup_code:code,p_state:defaults});readKey=d.view_key;writeKey=d.control_key;location.href=url("remote")}catch(e){$("setup-message").textContent=e.message}finally{$("create").disabled=false}};
 $("new-match").onclick=()=>{if(confirm("Yeni maç oluşturma ekranına dönülsün mü? Mevcut bağlantı çalışmaya devam eder."))location.href=location.pathname};
 $("start").onclick=start;$("pause").onclick=pause;$("minus-min").onclick=()=>mutate(s=>setElapsed(s,clock(s)-60));$("plus-min").onclick=()=>mutate(s=>setElapsed(s,clock(s)+60));$("reset-time").onclick=()=>{if(confirm("Maç saati sıfırlansın mı?"))mutate(s=>{s.elapsed=s.period==="2"?s.halfMinutes*60:0;s.startedAt=null})};
 document.querySelectorAll("[data-period]").forEach(e=>e.onclick=()=>mutate(s=>{let p=e.dataset.period;if(p===s.period)return;if(p==="1")s.elapsed=0;else if(p==="2")s.elapsed=s.halfMinutes*60;else s.elapsed=clock(s);s.startedAt=null;s.period=p}));
 document.querySelectorAll("[data-score]").forEach(e=>e.onclick=()=>{const [side,amount]=e.dataset.score.split(":");mutate(s=>{let k=side+"Score";s[k]=Math.max(0,Math.min(99,s[k]+Number(amount)));if(amount==="1"){s.lastGoal=now();s.lastGoalTeam=side}else{s.lastGoal=0}})});
 document.querySelectorAll("[data-card]").forEach(e=>e.onclick=()=>{const [key,amount]=e.dataset.card.split(":");mutate(s=>s[key]=Math.max(0,Math.min(99,s[key]+Number(amount))))});
 $("copy-view").onclick=()=>copy("view-link");$("copy-remote").onclick=()=>copy("remote-link");$("open-view").onclick=()=>window.open($("view-link").value,"_blank","noopener,noreferrer");
 $("settings").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);for(const name of ["homeLogo","awayLogo","sponsorLogo"]){if(f.get(name)&&!safeUrl(f.get(name))){toast("Logo adresi HTTPS ile başlamalı.");return}}mutate(s=>{for(const k of ["homeName","awayName","homeShort","awayShort","homeColor","awayColor","homeLogo","awayLogo","sponsor","sponsorLogo","theme"])s[k]=trim(f.get(k),k.endsWith("Logo")?1000:k.endsWith("Short")?6:k==="sponsor"?55:40);s.homeShort=s.homeShort.toUpperCase();s.awayShort=s.awayShort.toUpperCase();s.halfMinutes=Number(f.get("halfMinutes"));s.showCards=f.has("showCards");s.goalAnimation=f.has("goalAnimation")})};
 $("reset-match").onclick=()=>{if(confirm("Skor, kartlar ve maç saati sıfırlansın mı?"))mutate(s=>{for(const k of ["homeScore","awayScore","homeYellow","awayYellow","homeRed","awayRed","elapsed","lastGoal"])s[k]=0;s.startedAt=null;s.period="1";s.lastGoalTeam=""})};
}
if(overlay){document.documentElement.classList.add("overlay-mode");document.body.classList.add("overlay-mode");$("overlay").classList.remove("hidden")}else{$("dashboard").classList.remove("hidden");handlers();if(!configured)$("setup-note").textContent="Supabase yapılandırması henüz yok. Demo ile tasarımı ve kontrolleri deneyebilirsin.";if(!local&&!writeKey&&readKey)$("setup-message").textContent="Bu bağlantı yalnızca yayın içindir."}
if(local||(readKey&&(overlay||writeKey))){refresh();setInterval(refresh,1500);setInterval(tick,250);if(local)window.addEventListener("storage",refresh)}else if(!overlay)conn(false,"KURULUM");
