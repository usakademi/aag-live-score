"use strict";
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search), keys=new URLSearchParams(location.hash.slice(1));
const overlay=params.get("overlay")==="1", demo=params.get("demo")==="1";
const config=window.AAG_CONFIG||{};
const configured=/^https:\/\/[^/]+/.test(config.supabaseUrl||"")&&!!config.supabaseKey&&!config.supabaseKey.startsWith("sb_secret_");
const CLUB_LOGO="data:image/webp;base64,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";
const CLUB={homeName:"İnegöl Genç Yıldızlar",homeShort:"İGY",homeColor:"#901b2a",homeLogo:""};
const defaults={...CLUB,awayName:"Rakip Takım",awayShort:"RAK",awayColor:"#ae292f",homeLogo:"",awayLogo:"",homeScore:0,awayScore:0,homeYellow:0,awayYellow:0,homeRed:0,awayRed:0,elapsed:0,startedAt:null,period:"1",halfMinutes:30,sponsor:"",sponsorLogo:"",theme:"classic",showCards:true,goalAnimation:true,lastGoal:0,lastGoalTeam:""};
let state=null, revision=0, timeOffset=0, readKey=keys.get("view"), writeKey=keys.get("control"), local=demo, busy=false, polling=false, ready=false;
const now=()=>Math.round(Date.now()+timeOffset);
const clock=(s=state,t=now())=>Math.max(0,Math.floor(s.elapsed+(s.startedAt!==null?Math.max(0,t-s.startedAt)/1000:0)));
const format=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const periodText=p=>({"1":"1. DEVRE","2":"2. DEVRE",HT:"DEVRE ARASI",FT:"MAÇ SONU"})[p]||"";
const clone=s=>JSON.parse(JSON.stringify(s));
const storageKey="aag-live-score-demo-v1";
const trim=(s,n)=>String(s||"").trim().slice(0,n);

// Private device storage. Nothing is stored unless the owner explicitly opts in.
const trustedKey="igy-live-score-trusted-code-v1",historyKey="igy-live-score-recent-v1";
const isUuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
function getTrusted(){try{return localStorage.getItem(trustedKey)||""}catch{return ""}}
function saveTrusted(code){try{localStorage.setItem(trustedKey,code);return true}catch{return false}}
function recentMatches(){try{const a=JSON.parse(localStorage.getItem(historyKey)||"[]");return Array.isArray(a)?a.filter(m=>m&&isUuid(m.view)&&isUuid(m.control)).slice(0,12):[]}catch{return []}}
function saveRecent(list){try{localStorage.setItem(historyKey,JSON.stringify(list.slice(0,12)));return true}catch{return false}}
function rememberMatch(view,control,s){
  if(overlay||local||!getTrusted()||!isUuid(view)||!isUuid(control))return;
  const list=recentMatches(),old=list.find(m=>m.view===view);
  const record={view,control,awayName:trim(s.awayName,40)||"Rakip Takım",homeScore:s.homeScore||0,awayScore:s.awayScore||0,period:s.period||"1",updatedAt:Date.now(),createdAt:old?.createdAt||Date.now()};
  saveRecent([record,...list.filter(m=>m.view!==view)]);
}
function matchLink(m){const u=new URL(location.pathname,location.origin);u.hash=new URLSearchParams({view:m.view,control:m.control}).toString();return u.href}
function renderRecent(){
 const panel=$("recent-panel"),list=$("recent-list");if(!panel||!list)return;
 const history=getTrusted()?recentMatches():[];
 panel.classList.toggle("hidden",!history.length);
 list.replaceChildren();
 for(const m of history){
   const row=node("div","recent-row"),info=node("div","recent-info");
   info.append(node("strong","","İGY "+m.homeScore+" – "+m.awayScore+" "+m.awayName),node("small","muted",new Date(m.updatedAt).toLocaleString("tr-TR")+" · "+periodText(m.period)));
   const open=node("button","secondary","Aç");open.type="button";open.onclick=()=>location.href=matchLink(m);
   const remove=node("button","quiet","Kaldır");remove.type="button";remove.title="Yalnızca bu cihazın listesinden kaldır";remove.onclick=()=>{saveRecent(recentMatches().filter(x=>x.view!==m.view));renderRecent()};
   row.append(info,open,remove);list.append(row);
 }
}
function renderTrust(){
 const remember=$("remember-device"),notice=$("trust-notice"),forget=$("forget-device");if(!remember||!notice||!forget)return;
 const trusted=getTrusted();
 remember.checked=!!trusted;
 if(trusted)$("setup-code").value=trusted;
 notice.textContent=trusted?"Bu cihaz hatırlanıyor. Yeni maç oluşturmak için kodu yeniden yazman gerekmiyor.":"Yalnızca kendi telefonunda veya bilgisayarında kullan. Kod ve son maçların özel bağlantıları bu tarayıcıda saklanır.";
 forget.classList.toggle("hidden",!trusted);renderRecent();
}
function forgetDevice(){try{localStorage.removeItem(trustedKey);localStorage.removeItem(historyKey)}catch{}$("setup-code").value="";renderTrust();$("setup-message").textContent="Bu cihazdaki kayıtlı kod ve maç bağlantıları kaldırıldı."}

function safeUrl(s){try{let u=new URL(s);return u.protocol==="https:"?u.href:""}catch{return ""}}
function toast(msg){const e=$("message");e.textContent=msg;clearTimeout(toast.t);toast.t=setTimeout(()=>e.textContent="",3600)}
function conn(ok,label){const el=$("connection");el.className="status "+(ok?"online":"offline");el.textContent=label}
function url(kind){const u=new URL(location.pathname,location.origin);if(local)u.searchParams.set("demo","1");if(kind==="view")u.searchParams.set("overlay","1");if(!local){let h=new URLSearchParams();h.set("view",readKey);if(kind==="remote")h.set("control",writeKey);u.hash=h.toString()}return u.href}
async function rpc(name,body){if(!configured)throw Error("Supabase bağlantısı ayarlanmamış.");const start=Date.now();const headers={"apikey":config.supabaseKey,"Content-Type":"application/json"};if(config.supabaseKey.startsWith("eyJ"))headers.Authorization="Bearer "+config.supabaseKey;const res=await fetch(config.supabaseUrl.replace(/\/$/,"")+"/rest/v1/rpc/"+name,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store",referrerPolicy:"no-referrer"});const out=await res.json().catch(()=>null);if(!res.ok)throw Error(out?.message||"Sunucu bağlantısı başarısız.");if(Number.isFinite(out?.server_time))timeOffset=out.server_time-(start+Date.now())/2;return out}
function accept(data){if(!data?.state||!Number.isInteger(data.revision))throw Error("Maç bulunamadı.");if(state&&data.revision<revision)return;if(data.revision!==revision||!state){state={...defaults,...data.state,...CLUB};revision=data.revision;render();rememberMatch(readKey,writeKey,state)}else tick()}
function localRead(){try{return JSON.parse(localStorage.getItem(storageKey))||{state:clone(defaults),revision:0}}catch{return {state:clone(defaults),revision:0}}}
function localSave(s){let d=localRead();d={state:s,revision:d.revision+1};localStorage.setItem(storageKey,JSON.stringify(d));return d}
async function refresh(){if(polling||busy||(!local&&!readKey))return;polling=true;try{let d=local?localRead():await rpc("aag_read_match",{p_view:readKey});accept(d);if(!overlay)conn(true,local?"DEMO":"BAĞLI");if(!ready&&!overlay){ready=true;showMatch()}}catch(e){if(!overlay){conn(false,"BAĞLANTI YOK");if(!ready)$("setup-message").textContent=e.message}}finally{polling=false}}
async function mutate(fn){if(!state||busy)return;busy=true;try{let current=local?localRead():await rpc("aag_read_match",{p_view:readKey});let s={...defaults,...current.state,...CLUB};fn(s);let data=local?localSave(s):await rpc("aag_update_match",{p_control:writeKey,p_revision:current.revision,p_state:s});accept(data);conn(true,local?"DEMO":"BAĞLI");return true}catch(e){toast(e.message+" Tekrar deneyin.");conn(false,"GÜNCELLENEMEDİ");return false}finally{busy=false}}
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function contrast(hex){const n=/^#[0-9a-f]{6}$/i.test(hex)?hex.slice(1):"000000";let a=[0,2,4].map(i=>parseInt(n.slice(i,i+2),16));return a[0]*.299+a[1]*.587+a[2]*.114>155?"#111923":"#ffffff"}

const LOGO_BASE="https://usakademi.github.io/aag-live-score/logo/";
const logoCache=new Map();
let archiveTeams=[], archiveReady=false;
function logoId(url){const id=typeof url==="string"&&url.startsWith(LOGO_BASE)?url.slice(LOGO_BASE.length):"";return isUuid(id)?id:""}
function resolveLogo(url){
 const id=logoId(url);if(!id)return Promise.resolve(safeUrl(url));
 if(!logoCache.has(id)){
   const request=rpc("aag_read_opponent_logo",{p_logo:id}).then(r=>{
     if(typeof r?.data!=="string"||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.data))throw Error("Logo geçersiz");
     return r.data;
   }).catch(e=>{logoCache.delete(id);throw e});
   logoCache.set(id,request);
 }
 return logoCache.get(id);
}
function setLogoImage(img,url){resolveLogo(url).then(src=>{if(src)img.src=src;else img.remove()}).catch(()=>img.remove())}
async function prepareUpload(file){
 if(!file||!["image/png","image/jpeg","image/webp"].includes(file.type))throw Error("PNG, JPG veya WEBP logo seç.");
 if(file.size>10*1024*1024)throw Error("Logo en fazla 10 MB olabilir.");
 const objectUrl=URL.createObjectURL(file);
 try{
   const source=new Image();
   await new Promise((ok,fail)=>{source.onload=ok;source.onerror=()=>fail(Error("Görsel okunamadı."));source.src=objectUrl});
   for(const size of [160,128,96]){
     const canvas=document.createElement("canvas");
     canvas.width=size;canvas.height=size;
     const ratio=Math.min(size/source.naturalWidth,size/source.naturalHeight);
     const w=source.naturalWidth*ratio,h=source.naturalHeight*ratio;
     canvas.getContext("2d").drawImage(source,(size-w)/2,(size-h)/2,w,h);
     const data=canvas.toDataURL("image/webp",.88);
     if(data.length<=45000)return data;
   }
   throw Error("Logo sıkıştırılamadı. Daha küçük bir görsel seç.");
 }finally{URL.revokeObjectURL(objectUrl)}
}
function archiveStatus(msg){const el=$("archive-status");if(el)el.textContent=msg}
function updateLogoPreview(url){
 const preview=$("opponent-logo-preview");if(!preview)return;
 preview.replaceChildren();
 if(!url)return;
 const image=node("img");image.alt="Rakip takım logosu";image.onerror=()=>image.remove();preview.append(image);setLogoImage(image,url);
}
async function loadArchive(){
 if(!$("opponent-select")||local||!writeKey){if(local)archiveStatus("Takım arşivi ve dosya yükleme canlı maçta kullanılabilir.");return}
 try{
  const r=await rpc("aag_list_opponents",{p_control:writeKey});
  archiveTeams=Array.isArray(r?.teams)?r.teams:[];
  archiveReady=true;
  const select=$("opponent-select");select.replaceChildren(new Option("Arşivden takım seç…",""));
  for(const team of archiveTeams)select.append(new Option(team.name,team.id));
  select.disabled=false;
  if($("opponent-file"))$("opponent-file").disabled=false;
  archiveStatus(archiveTeams.length?archiveTeams.length+" takım arşivde kayıtlı.":"İlk rakibini kaydederek takım arşivini oluştur.");
 }catch(e){archiveReady=false;archiveStatus("Takım arşivi henüz hazır değil. Supabase arşiv kurulumundan sonra tekrar aç. HTTPS logo adresi kullanabilirsin.")}
}
function chooseOpponent(){
 const t=archiveTeams.find(item=>item.id===$("opponent-select").value);if(!t)return;
 const f=$("settings").elements;
 f.awayName.value=t.name;f.awayShort.value=t.short;f.awayColor.value=t.color;f.awayLogo.value=t.logo||"";
 if($("opponent-file"))$("opponent-file").value="";
 updateLogoPreview(t.logo);archiveStatus("Takım bilgileri dolduruldu. Ayarları kaydederek yayına uygula.");
}

function team(s,side){
  const e=node("div","board-team board-team-"+side);
  e.style.setProperty("--team",s[side+"Color"]);
  const short=s[side+"Short"], crest=node("div","board-crest");
  crest.append(node("span","board-crest-initials",short.slice(0,3)));
  crest.setAttribute("aria-hidden","true");
  const u=side==="home"?CLUB_LOGO:safeUrl(s[side+"Logo"]);
  if(u){
    const img=node("img","board-crest-image");
    img.alt="";img.referrerPolicy="no-referrer";
    img.onload=()=>crest.classList.add("has-logo");
    img.onerror=()=>{img.remove();crest.classList.remove("has-logo")};
    crest.append(img);if(side==="home")img.src=u;else setLogoImage(img,u);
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
  brand.append(node("strong","board-brand-mark","İGY"),node("span","board-brand-text","LIVE SCORE"));m.append(brand);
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
function showMatch(){$("setup").classList.add("hidden");if($("recent-panel"))$("recent-panel").classList.add("hidden");$("match").classList.remove("hidden");$("demo-banner").classList.toggle("hidden",!local);$("view-link").value=url("view");$("remote-link").value=url("remote");fillSettings();render();updateLogoPreview(state.awayLogo);loadArchive()}
function setElapsed(s,value){s.elapsed=Math.max(0,value);if(s.startedAt!==null)s.startedAt=now()}
function start(){mutate(s=>{if(s.startedAt===null&&!["HT","FT"].includes(s.period))s.startedAt=now()})}
function pause(){mutate(s=>{s.elapsed=clock(s);s.startedAt=null})}
async function copy(id){const e=$(id);try{await navigator.clipboard.writeText(e.value);toast("Bağlantı kopyalandı.")}catch{e.select();toast("Bağlantıyı seçip kopyalayın.")}}
function openDemo(){location.href="?demo=1"}
function handlers(){
 $("demo").onclick=openDemo;
 if($("forget-device"))$("forget-device").onclick=()=>{if(confirm("Bu cihazdaki kod ve son maç bağlantıları kaldırılsın mı? Veritabanındaki maçlar silinmez."))forgetDevice()};
 $("create").onclick=async()=>{const code=$("setup-code").value.trim();if(!code){$("setup-message").textContent="Maç oluşturma kodunu girin.";return}if(!configured){$("setup-message").textContent="Önce config.js dosyasını ayarlayın veya demoyu açın.";return}$("create").disabled=true;
 try{let d=await rpc("aag_create_match",{p_setup_code:code,p_state:defaults});readKey=d.view_key;writeKey=d.control_key;
   if($("remember-device")?.checked){if(saveTrusted(code))rememberMatch(readKey,writeKey,d.state||defaults);else alert("Tarayıcı bu cihazı hatırlamaya izin vermedi. Maç yine de oluşturuldu.")}
   else if(getTrusted()){try{localStorage.removeItem(trustedKey);localStorage.removeItem(historyKey)}catch{}}
   location.href=url("remote");
 }catch(e){$("setup-message").textContent=e.message+" Kod yenilendiyse yeni kodu gir."}finally{$("create").disabled=false}};
 $("new-match").onclick=()=>{if(confirm("Yeni maç oluşturma ekranına dönülsün mü? Mevcut bağlantı çalışmaya devam eder."))location.href=location.pathname};
 $("start").onclick=start;$("pause").onclick=pause;$("minus-min").onclick=()=>mutate(s=>setElapsed(s,clock(s)-60));$("plus-min").onclick=()=>mutate(s=>setElapsed(s,clock(s)+60));$("reset-time").onclick=()=>{if(confirm("Maç saati sıfırlansın mı?"))mutate(s=>{s.elapsed=s.period==="2"?s.halfMinutes*60:0;s.startedAt=null})};
 document.querySelectorAll("[data-period]").forEach(e=>e.onclick=()=>mutate(s=>{let p=e.dataset.period;if(p===s.period)return;if(p==="1")s.elapsed=0;else if(p==="2")s.elapsed=s.halfMinutes*60;else s.elapsed=clock(s);s.startedAt=null;s.period=p}));
 document.querySelectorAll("[data-score]").forEach(e=>e.onclick=()=>{const [side,amount]=e.dataset.score.split(":");mutate(s=>{let k=side+"Score";s[k]=Math.max(0,Math.min(99,s[k]+Number(amount)));if(amount==="1"){s.lastGoal=now();s.lastGoalTeam=side}else{s.lastGoal=0}})});
 document.querySelectorAll("[data-card]").forEach(e=>e.onclick=()=>{const [key,amount]=e.dataset.card.split(":");mutate(s=>s[key]=Math.max(0,Math.min(99,s[key]+Number(amount))))});
 $("copy-view").onclick=()=>copy("view-link");$("copy-remote").onclick=()=>copy("remote-link");$("open-view").onclick=()=>window.open($("view-link").value,"_blank","noopener,noreferrer");
 if($("opponent-select"))$("opponent-select").onchange=chooseOpponent;
 if($("opponent-file"))$("opponent-file").onchange=()=>{const f=$("opponent-file").files[0];if(f)archiveStatus(f.name+" · Ayarları kaydedince logo yüklenir.")};
 if($("settings").elements.awayLogo)$("settings").elements.awayLogo.onchange=e=>updateLogoPreview(e.target.value);
 $("settings").onsubmit=async e=>{
   e.preventDefault();if(busy)return;const form=e.target,f=new FormData(form),button=form.querySelector('button[type="submit"]');
   for(const name of ["awayLogo","sponsorLogo"]){if(f.get(name)&&!safeUrl(f.get(name))){toast("Logo adresi HTTPS ile başlamalı.");return}}
   const name=trim(f.get("awayName"),40),short=trim(f.get("awayShort"),6).toLocaleUpperCase("tr-TR"),color=f.get("awayColor"),file=$("opponent-file")?.files[0];
   if(!name||!short){toast("Rakip takım adı ve kısaltması gerekli.");return}
   let logo=trim(f.get("awayLogo"),1000),archiveError="";
   if(button)button.disabled=true;
   try{
     const data=file?await prepareUpload(file):"";
     if(file&&!archiveReady)throw Error("Logo yüklemek için takım arşivi kurulmalı.");
     if(archiveReady&&!local){
       try{
         const t=await rpc("aag_save_opponent",{p_control:writeKey,p_name:name,p_short:short,p_color:color,p_logo_url:logo,p_logo_data:data});logo=t.logo||"";
       }catch(error){if(file)throw error;archiveError=error.message}
     }
     const ok=await mutate(s=>{
       s.awayName=name;s.awayShort=short;s.awayColor=color;s.awayLogo=logo;
       for(const k of ["sponsor","sponsorLogo","theme"])s[k]=trim(f.get(k),k.endsWith("Logo")?1000:k==="sponsor"?55:40);
       s.halfMinutes=Number(f.get("halfMinutes"));s.showCards=f.has("showCards");s.goalAnimation=f.has("goalAnimation");
     });
     if(ok){form.elements.awayLogo.value=logo;if($("opponent-file"))$("opponent-file").value="";updateLogoPreview(logo);if(archiveReady&&!archiveError){await loadArchive();toast("Maç ayarları ve rakip takım kaydedildi.")}else toast(archiveError?"Maç kaydedildi; takım arşive eklenemedi.":"Maç ayarları kaydedildi.")}
   }catch(error){toast(error.message)}finally{if(button)button.disabled=false}
 };
 $("reset-match").onclick=()=>{if(confirm("Skor, kartlar ve maç saati sıfırlansın mı?"))mutate(s=>{for(const k of ["homeScore","awayScore","homeYellow","awayYellow","homeRed","awayRed","elapsed","lastGoal"])s[k]=0;s.startedAt=null;s.period="1";s.lastGoalTeam=""})};
}
if(overlay){document.documentElement.classList.add("overlay-mode");document.body.classList.add("overlay-mode");$("overlay").classList.remove("hidden")}else{$("dashboard").classList.remove("hidden");if($("club-logo"))$("club-logo").src=CLUB_LOGO;handlers();renderTrust();if(!configured)$("setup-note").textContent="Supabase yapılandırması henüz yok. Demo ile tasarımı ve kontrolleri deneyebilirsin.";if(!local&&!writeKey&&readKey)$("setup-message").textContent="Bu bağlantı yalnızca yayın içindir."}
if(local||(readKey&&(overlay||writeKey))){refresh();setInterval(refresh,1500);setInterval(tick,250);if(local)window.addEventListener("storage",refresh)}else if(!overlay)conn(false,"KURULUM");
