/* =====================================================================
   TEKNOFEST 2027 Takip — UYGULAMA MANTIĞI (app.js)
   Kayıt (localStorage), hesaplamalar, sayfa çizimi ve tıklama olayları.
   Veriler js/data.js dosyasından gelir; bu dosyadan ÖNCE yüklenmelidir.
   ===================================================================== */
"use strict";

/* =====================================================================
   3) DURUM & KALICILIK
   ===================================================================== */
/* v2: bom (yarışma → parça listesi), team (yarışma → üye listesi) ve cfg eklendi.
   Bir yarışmanın listesi hiç düzenlenmediyse state.bom[c] / state.team[c] boştur ve varsayılan liste gösterilir. */
const UI_DEFAULTS = { filter:"all", theme:null, open:{}, onlyOpen:false, bomTab:"ida", teamTab:"ida", bomSort:null };
let state = { v: 2, checks: {}, notes: {}, ms: {}, per: {}, bom: {}, team: {}, cfg: { fil: 800 }, ui: Object.assign({}, UI_DEFAULTS) };
function loadState(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){ const p = JSON.parse(raw); state = Object.assign(state, p); state.ui = Object.assign({}, UI_DEFAULTS, p.ui || {}); }
  }catch(e){ /* depolama kullanılamıyor */ }
  state.v = 2;
  if(!state.bom || typeof state.bom !== "object") state.bom = {};
  if(!state.team || typeof state.team !== "object") state.team = {};
  state.cfg = Object.assign({ fil: 800 }, state.cfg || {});
  if(!COMPS[state.ui.bomTab]) state.ui.bomTab = "ida";
  if(!COMPS[state.ui.teamTab]) state.ui.teamTab = "ida";
}
let saveTimer = null;
function saveState(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(()=>{ try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }catch(e){ toast("⚠️ Tarayıcı depolaması kullanılamıyor — JSON ile dışa aktarın."); } }, 250);
}

/* =====================================================================
   4) TARİH YARDIMCILARI
   ===================================================================== */
const MONTHS = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
function parseD(s){ const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); }
function isoD(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function addDays(d, n){ const r = new Date(d); r.setDate(r.getDate()+n); return r; }
function today(){ const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
function fmt(d, withYear){ return d.getDate()+" "+MONTHS[d.getMonth()]+(withYear?" "+d.getFullYear():""); }
function fmtRange(s, e, withYear){
  if(!e || +e === +s) return fmt(s, withYear);
  if(s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) return s.getDate()+"–"+fmt(e, withYear);
  return fmt(s, false)+" – "+fmt(e, withYear);
}
function weekStart(i){ return addDays(SEASON_MONDAY, i*7); }
function weekEnd(i){ return addDays(SEASON_MONDAY, i*7+6); }
function daysBetween(a, b){ return Math.round((b - a) / 86400000); }

/* =====================================================================
   5) TÜRETİLMİŞ VERİ
   ===================================================================== */
function getMilestones(){
  return DEFAULT_MS.map(m=>{
    const o = state.ms[m.id] || {};
    const s = parseD(o.s || m.s);
    const eStr = (o.e !== undefined ? o.e : m.e) || "";
    let e = eStr ? parseD(eStr) : s; if(e < s) e = s;
    return Object.assign({}, m, { sd: s, ed: e, firm: !!o.f });
  });
}
function getPeriods(){
  return DEFAULT_PERIODS.map(p=>{
    const o = state.per[p.id] || {};
    const s = parseD(o.s || p.s); let e = parseD(o.e || p.e); if(e < s) e = s;
    return Object.assign({}, p, { sd: s, ed: e });
  });
}
let MS = [], PER = [], MSMAP = {};
function refreshDerived(){ MS = getMilestones(); PER = getPeriods(); MSMAP = {}; MS.forEach(m=>MSMAP[m.id]=m); }

function visibleComps(){ return state.ui.filter === "all" ? Object.keys(COMPS) : [state.ui.filter]; }
function visibleGroups(){ return ["gen"].concat(visibleComps()); }

function weekPeriods(i){
  const ws = weekStart(i), out = [];
  PER.forEach(p=>{
    let n = 0; for(let k=0;k<7;k++){ const d = addDays(ws,k); if(d >= p.sd && d <= p.ed) n++; }
    if(n >= 3) out.push(p);
  });
  return out;
}
function weekMilestones(i, comps){
  const ws = weekStart(i), we = weekEnd(i);
  return MS.filter(m => (comps.includes(m.c) || m.c === "ortak") && m.sd <= we && m.ed >= ws)
           .sort((a,b)=>a.sd-b.sd);
}
function weekInfo(i){
  const comps = visibleComps();
  const per = weekPeriods(i);
  const exam = per.some(p=>p.t==="exam");
  const light = per.some(p=>p.t==="light");
  const ms = weekMilestones(i, comps);
  // Uzun teslim pencerelerinde (ör. 3 haftalık taahhütname penceresi) yalnızca son günün haftası kritik sayılır
  const we = weekEnd(i), ws = weekStart(i);
  const crit = ms.some(m => m.c !== "ortak" && (m.k==="final" ||
    (m.k==="deadline" && ((m.ed >= ws && m.ed <= we) || daysBetween(m.sd, m.ed) <= 8))));
  const rv = WEEKS[i].rv ? Object.keys(WEEKS[i].rv).filter(c=>comps.includes(c)) : [];
  let type = "normal";
  if(exam) type = "exam"; else if(crit) type = "crit"; else if(rv.length) type = "rev"; else if(light) type = "light";
  return { per, exam, light, ms, crit, rv, type };
}
function currentWeekIndex(){
  const t = today();
  if(t < SEASON_MONDAY) return 0;
  const i = Math.floor(daysBetween(SEASON_MONDAY, t) / 7);
  return Math.min(i, WEEKS.length-1);
}
function seasonStarted(){ return today() >= KICKOFF; }

function taskId(wi, g, ti){ return wi+"-"+g+"-"+ti; }
function weekTasks(wi, groups){
  const out = [];
  groups.forEach(g=>{ (WEEKS[wi][g]||[]).forEach((t,ti)=>out.push(taskId(wi,g,ti))); });
  return out;
}
function countDone(ids){ let d=0; ids.forEach(id=>{ if(state.checks[id]) d++; }); return d; }

/* =====================================================================
   6) METİN YARDIMCILARI
   ===================================================================== */
function esc(s){ return String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function fillTokens(text){
  return esc(text).replace(/@([a-z]{1,2}_[a-z0-9]+)/g, (m,id)=>{
    const ms = MSMAP[id]; if(!ms) return m;
    return "<b>"+fmtRange(ms.sd, ms.ed, false)+"</b>"+(ms.firm ? "" : " <span class=\"est\">tahmini</span>");
  });
}
function compChip(c){
  if(c === "ortak") return '<span class="chip c-ortak">🎪 Ortak</span>';
  return '<span class="chip c-'+c+'">'+COMPS[c].icon+" "+esc(COMPS[c].name)+"</span>";
}

/* =====================================================================
   7) RENDER
   ===================================================================== */
const $ = s => document.querySelector(s);

function renderTabs(){
  const items = [["all","Tümü",null]].concat(Object.keys(COMPS).map(c=>[c, COMPS[c].icon+" "+COMPS[c].name, c]));
  $("#tabs").innerHTML = items.map(([k,l,c])=>
    '<button class="tab" role="tab" data-f="'+k+'" aria-selected="'+(state.ui.filter===k)+'">'+
    (c ? '<span class="dot" style="background:var(--'+c+')"></span>' : "")+esc(l)+"</button>").join("");
}

function renderStats(){
  const groups = visibleGroups();
  let all = []; WEEKS.forEach((w,i)=>{ all = all.concat(weekTasks(i, groups)); });
  const done = countDone(all), pct = all.length ? Math.round(done*100/all.length) : 0;
  $("#mainBar").style.width = pct+"%";
  $("#mainPct").textContent = "%"+pct+" · "+done+"/"+all.length+" görev";
  $("#stats").innerHTML = Object.keys(COMPS).map(c=>{
    let ids = []; WEEKS.forEach((w,i)=>{ ids = ids.concat(weekTasks(i,[c])); });
    const d = countDone(ids), p = ids.length ? Math.round(d*100/ids.length) : 0;
    const next = MS.filter(m=>m.c===c && m.ed >= today()).sort((a,b)=>a.sd-b.sd)[0];
    return '<div class="card stat" data-f="'+c+'" title="Bu yarışmaya filtrele">'+
      '<div class="lbl"><span>'+COMPS[c].icon+" "+esc(COMPS[c].full)+'</span><span>'+d+"/"+ids.length+"</span></div>"+
      '<div class="val">%'+p+"</div>"+
      '<div class="bar"><i style="width:'+p+'%;background:var(--'+c+')"></i></div>'+
      '<div class="lbl" style="margin-top:6px"><span>'+(next ? "Sıradaki: "+esc(next.l) : "Sezon tamamlandı")+'</span><span>'+(next ? fmtRange(next.sd,next.ed,false) : "")+"</span></div></div>";
  }).join("");
}

function renderUpcoming(){
  const comps = visibleComps(), t = today();
  $("#todayLbl").textContent = "Bugün: "+fmt(t, true);
  const list = MS.filter(m => (comps.includes(m.c) || m.c==="ortak") && m.ed >= t).sort((a,b)=>a.sd-b.sd).slice(0,7);
  $("#upcoming").innerHTML = list.length ? list.map(m=>{
    const d = daysBetween(t, m.sd);
    const dl = d > 0 ? d+" gün" : (d === 0 ? "Bugün" : "Sürüyor");
    return "<li>"+compChip(m.c)+"<div><div><b>"+esc(m.l)+"</b></div><div class=\"muted\" style=\"font-size:12px\">"+KIND_LABEL[m.k]+" · "+
      (m.firm ? '<span class="firm">kesin</span>' : '<span class="est">tahmini / 2026 bazlı</span>')+"</div></div>"+
      '<div class="when"><div class="days">'+dl+"</div>"+fmtRange(m.sd, m.ed, true)+"</div></li>";
  }).join("") : '<li class="muted">Yaklaşan kilometre taşı yok.</li>';
}

function renderStrip(){
  const cur = currentWeekIndex(), started = seasonStarted();
  let lastMonth = -1;
  $("#strip").innerHTML = WEEKS.map((w,i)=>{
    const info = weekInfo(i), ws = weekStart(i);
    const mth = addDays(ws,3).getMonth();
    const lab = mth !== lastMonth ? '<span class="m">'+MONTHS[mth]+"</span>" : ""; lastMonth = mth;
    const tip = "H"+(i+1)+" · "+fmtRange(i===0?KICKOFF:ws, weekEnd(i), true)+" · "+w.th+(info.ms.length ? " · "+info.ms.map(m=>(m.c==="ortak"?"Ortak":COMPS[m.c].name)+": "+m.l).join(", ") : "");
    return '<div class="cell t-'+info.type+((started && i===cur) || (!started && i===0) ? " now" : "")+'" data-w="'+i+'" title="'+esc(tip)+'">'+lab+"</div>";
  }).join("");
}

function groupHTML(wi, g, info){
  const list = WEEKS[wi][g] || [];
  if(!list.length) return "";
  const meta = g === "gen" ? GROUP_META.gen : COMPS[g];
  const rvName = WEEKS[wi].rv && WEEKS[wi].rv[g];
  const onlyOpen = state.ui.onlyOpen;
  const items = list.map((t,ti)=>{
    const id = taskId(wi,g,ti), ck = !!state.checks[id];
    if(onlyOpen && ck) return "";
    return '<li><label class="task"><input type="checkbox" data-id="'+id+'"'+(ck?" checked":"")+'><span class="tx">'+fillTokens(t[2])+
      '<span class="tags"><span class="tag">'+ROLES[t[0]]+'</span><span class="tag lv-'+t[1]+'">'+LEVELS[t[1]]+"</span></span></span></label></li>";
  }).join("");
  if(!items) return '<section class="grp g-'+g+'"><h4>'+meta.icon+" "+esc(meta.name)+'</h4><div class="muted" style="font-size:12px">✓ Tüm görevler tamamlandı</div></section>';
  return '<section class="grp g-'+g+'"><h4>'+meta.icon+" "+esc(meta.name)+(rvName ? ' <span class="badge b-rev">🔍 İç Denetim: '+esc(rvName)+"</span>" : "")+"</h4><ul>"+items+"</ul></section>";
}

function weekProgress(wi){
  const ids = weekTasks(wi, visibleGroups()), d = countDone(ids);
  return { d, n: ids.length, p: ids.length ? Math.round(d*100/ids.length) : 0 };
}

function isOpen(i){
  if(state.ui.open[i] !== undefined) return state.ui.open[i];
  const cur = currentWeekIndex();
  return i === cur || i === cur+1;
}

function renderWeeks(){
  const cur = currentWeekIndex(), started = seasonStarted();
  const groups = visibleGroups();
  $("#weeksTitle").textContent = "Haftalık Sprintler — "+(state.ui.filter==="all" ? "Tüm yarışmalar" : COMPS[state.ui.filter].full);
  let lastPh = -1;
  $("#weeks").innerHTML = WEEKS.map((w,i)=>{
    const info = weekInfo(i), pr = weekProgress(i);
    const allDone = pr.n > 0 && pr.d === pr.n;
    let phHTML = "";
    if(w.ph && w.ph !== lastPh){ phHTML = '<div class="tl-phase">'+esc(PHASES[w.ph])+"</div>"; lastPh = w.ph; }
    const ws = i===0 ? KICKOFF : weekStart(i);
    const isNow = started ? i===cur : false;
    const badges = [];
    if(isNow) badges.push('<span class="badge b-now">📍 Bu hafta</span>');
    if(!started && i===0) badges.push('<span class="badge b-now">🚀 Başlangıç</span>');
    info.per.forEach(p=>badges.push(p.t==="exam" ? '<span class="badge b-exam">📝 '+esc(p.l)+' — Pasif Dönem</span>' : '<span class="badge b-light">🌙 '+esc(p.l)+"</span>"));
    if(info.crit) badges.push('<span class="badge b-crit">⚠️ Kritik Teslim</span>');
    info.rv.forEach(c=>badges.push('<span class="badge b-rev">🔍 İç Denetim: '+COMPS[c].name+" "+esc(w.rv[c])+"</span>"));
    info.ms.forEach(m=>{ if(m.k!=="deadline" && m.k!=="final") badges.push('<span class="badge">'+(m.c==="ortak"?"🎪":COMPS[m.c].icon)+" "+esc(m.l.length>28?m.l.slice(0,27)+"…":m.l)+"</span>"); });
    const msHTML = info.ms.length ? '<div class="msl">'+info.ms.map(m=>
      '<div class="ms k-'+m.k+'"><span class="kind">'+KIND_LABEL[m.k]+"</span>"+compChip(m.c)+"<span>"+esc(m.l)+"</span><b>"+fmtRange(m.sd,m.ed,true)+"</b>"+
      (m.firm ? '<span class="firm">kesin</span>' : '<span class="est">tahmini / 2026 bazlı</span>')+"</div>").join("")+"</div>" : "";
    let pnote = "";
    if(info.exam) pnote = '<div class="pnote">📝 <b>Sınav Haftası – Pasif Dönem.</b> Ağır mühendislik veya rapor görevi atanmamıştır; yalnızca sipariş/kargo takibi, bireysel literatür ve dinlenme.</div>';
    else if(info.light) pnote = '<div class="pnote l">🌙 <b>Hafif tempo haftası</b> (bayram / bütünleme / tatil). Sınavı olan üyeler muaftır; görevler kısa tutulmuştur.</div>';
    const open = isOpen(i);
    const mk = isNow ? "now" : info.type;
    return phHTML+'<div class="tl-item tl-'+mk+(allDone ? " tl-done" : "")+'"><span class="tl-dot" aria-hidden="true">'+(allDone ? "✓" : (i+1))+"</span>"+
      '<article class="week t-'+info.type+(isNow?" now":"")+(open?" open":"")+'" id="w-'+i+'" data-w="'+i+'">'+
      '<div class="wk-head" data-toggle="'+i+'">'+
        '<div class="wk-main"><div class="wk-dates"><b>Hafta '+(i+1)+"</b> · "+fmtRange(ws, weekEnd(i), true)+(w.ph === 0 ? " · "+PHASES[0] : "")+"</div>"+
        "<h3>"+fillTokens(w.th)+"</h3>"+(badges.length ? '<div class="badges">'+badges.join("")+"</div>" : "")+"</div>"+
        '<div class="wk-prog'+(pr.n && pr.d===pr.n ? " done" : "")+'"><span class="wp-txt">'+(pr.n && pr.d===pr.n ? "✓ " : "")+pr.d+"/"+pr.n+'</span><div class="bar"><i style="width:'+pr.p+'%"></i></div></div>'+
        '<button class="chev" aria-label="Aç/kapat">▾</button>'+
      "</div>"+
      '<div class="wk-body">'+
        '<div class="deliv"><b>🎯 Haftanın Çıktısı (Deliverable):</b> '+fillTokens(w.out)+"</div>"+
        pnote + msHTML +
        '<div class="groups">'+groups.map(g=>groupHTML(i,g,info)).join("")+"</div>"+
        '<div class="notes">'+
          '<div class="nf"><label>✅ Bu Hafta Yapılanlar</label><textarea data-w="'+i+'" data-f="done" placeholder="Tamamlanan işler, test sonuçları…"></textarea></div>'+
          '<div class="nf"><label>🧭 Alınan Kararlar</label><textarea data-w="'+i+'" data-f="dec" placeholder="Toplantıda alınan kararlar…"></textarea></div>'+
          '<div class="nf"><label>⚠️ Eksikler / Engeller</label><textarea data-w="'+i+'" data-f="miss" placeholder="Geciken işler, eksik malzeme…"></textarea></div>'+
          '<div class="saved" id="saved-'+i+'"></div>'+
        "</div>"+
      "</div></article></div>";
  }).join("");
  document.querySelectorAll("#weeks textarea").forEach(ta=>{
    const n = state.notes[ta.dataset.w]; ta.value = (n && n[ta.dataset.f]) || "";
  });
}

function renderSettings(){
  $("#msTable").innerHTML = "<thead><tr><th>Yarışma</th><th>Kilometre taşı</th><th>Tür</th><th>Başlangıç</th><th>Bitiş (ops.)</th><th>Kesin</th></tr></thead><tbody>"+
    MS.map(m=>"<tr><td>"+compChip(m.c)+"</td><td>"+esc(m.l)+"</td><td class=\"muted\">"+KIND_LABEL[m.k]+"</td>"+
      '<td><input type="date" data-ms="'+m.id+'" data-k="s" value="'+isoD(m.sd)+'"></td>'+
      '<td><input type="date" data-ms="'+m.id+'" data-k="e" value="'+(+m.ed!==+m.sd ? isoD(m.ed) : "")+'"></td>'+
      '<td><input type="checkbox" data-ms="'+m.id+'" data-k="f"'+(m.firm?" checked":"")+"></td></tr>").join("")+"</tbody>";
  $("#perTable").innerHTML = "<thead><tr><th>Dönem</th><th>Tür</th><th>Başlangıç</th><th>Bitiş</th></tr></thead><tbody>"+
    PER.map(p=>"<tr><td>"+esc(p.l)+"</td><td>"+(p.t==="exam" ? '<span class="badge b-exam">Sınav – Pasif</span>' : '<span class="badge b-light">Hafif tempo</span>')+"</td>"+
      '<td><input type="date" data-per="'+p.id+'" data-k="s" value="'+isoD(p.sd)+'"></td>'+
      '<td><input type="date" data-per="'+p.id+'" data-k="e" value="'+isoD(p.ed)+'"></td></tr>').join("")+"</tbody>";
}

function renderAll(){
  refreshDerived();
  renderTabs(); renderStats(); renderUpcoming(); renderStrip(); renderWeeks(); renderSettings();
  renderHome(); renderBom(); renderTeam();
}

function updateProgressOnly(wi){
  renderStats();
  const pr = weekProgress(wi), card = document.getElementById("w-"+wi);
  if(card){
    const box = card.querySelector(".wk-prog");
    box.classList.toggle("done", pr.n>0 && pr.d===pr.n);
    box.querySelector(".wp-txt").textContent = (pr.n && pr.d===pr.n ? "✓ " : "")+pr.d+"/"+pr.n;
    box.querySelector(".bar i").style.width = pr.p+"%";
    const item = card.closest(".tl-item");
    if(item){
      const dn = pr.n > 0 && pr.d === pr.n;
      item.classList.toggle("tl-done", dn);
      item.querySelector(".tl-dot").textContent = dn ? "✓" : String(wi+1);
    }
  }
}

/* =====================================================================
   8) TEMA
   ===================================================================== */
function applyTheme(){
  if(state.ui.theme) document.documentElement.setAttribute("data-theme", state.ui.theme);
  else document.documentElement.removeAttribute("data-theme");
}
function toggleTheme(){
  const isDark = state.ui.theme ? state.ui.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  state.ui.theme = isDark ? "light" : "dark"; applyTheme(); saveState();
}

/* =====================================================================
   9) DIŞA / İÇE AKTARMA
   ===================================================================== */
function exportJSON(){
  const bom = {}, team = {};
  Object.keys(COMPS).forEach(c=>{ bom[c] = bomList(c); team[c] = teamList(c); });
  const data = { app: "teknofest2027-takip", v: 2, exportedAt: new Date().toISOString(),
    checks: state.checks, notes: state.notes, ms: state.ms, per: state.per, bom, team, cfg: state.cfg };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "teknofest2027-takip-"+isoD(new Date())+".json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
  toast("✅ JSON indirildi");
}
let pendingImport = null;
function handleImportFile(file){
  const r = new FileReader();
  r.onload = ()=>{
    try{
      const d = JSON.parse(r.result);
      if(!d || typeof d !== "object" || (!d.checks && !d.notes && !d.bom && !d.team)) throw new Error("Geçersiz biçim");
      pendingImport = { checks: d.checks || {}, notes: d.notes || {}, ms: d.ms || {}, per: d.per || {},
        bom: cleanCompLists(d.bom, "p"), team: cleanCompLists(d.team, "m"), cfg: (d.cfg && typeof d.cfg === "object") ? d.cfg : null };
      const nc = Object.values(pendingImport.checks).filter(Boolean).length;
      const nn = Object.keys(pendingImport.notes).length;
      const nb = Object.values(pendingImport.bom).reduce((a,l)=>a+l.length,0);
      const nm = Object.values(pendingImport.team).reduce((a,l)=>a+l.length,0);
      $("#impInfo").textContent = file.name+" · "+nc+" tamamlanmış görev, "+nn+" haftada not"+
        (nb ? ", "+nb+" BOM kalemi" : "")+(nm ? ", "+nm+" ekip üyesi" : "")+
        (d.exportedAt ? " · dışa aktarım: "+new Date(d.exportedAt).toLocaleString("tr-TR") : "");
      $("#impDlg").showModal();
    }catch(e){ toast("⚠️ Dosya okunamadı: "+e.message); }
  };
  r.readAsText(file);
}
function doImport(mode){
  const d = pendingImport; if(!d) return;
  if(mode === "replace"){
    state.checks = d.checks; state.notes = d.notes; state.ms = d.ms; state.per = d.per;
    state.bom = d.bom; state.team = d.team;
    if(d.cfg) state.cfg = Object.assign({ fil: 800 }, d.cfg);
  }else{
    Object.keys(d.bom).forEach(c=>{ state.bom[c] = mergeById(clone(bomList(c)), d.bom[c]); });
    Object.keys(d.team).forEach(c=>{ state.team[c] = mergeById(clone(teamList(c)), d.team[c]); });
    if(d.cfg) Object.assign(state.cfg, d.cfg);
    Object.keys(d.checks).forEach(k=>{ if(d.checks[k]) state.checks[k] = true; });
    Object.keys(d.notes).forEach(w=>{
      const inc = d.notes[w] || {}; state.notes[w] = state.notes[w] || {};
      ["done","dec","miss"].forEach(f=>{
        const a = (state.notes[w][f] || "").trim(), b = (inc[f] || "").trim();
        if(!b || a.includes(b)) return;
        state.notes[w][f] = a ? a+"\n— (içe aktarılan) —\n"+b : b;
      });
    });
    Object.assign(state.ms, d.ms); Object.assign(state.per, d.per);
  }
  pendingImport = null; saveState(); renderAll();
  toast(mode === "replace" ? "✅ Veri dosyadakiyle değiştirildi" : "✅ Veriler birleştirildi");
}

/* =====================================================================
   10) OLAYLAR
   ===================================================================== */
let toastTimer;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove("show"), 2600); }
function setFilter(f){ state.ui.filter = f; saveState(); renderAll(); }
function goToWeek(i){
  state.ui.open[i] = true; saveState();
  const el = document.getElementById("w-"+i); if(!el) return;
  el.classList.add("open"); el.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.addEventListener("click", e=>{
  const tab = e.target.closest(".tab, .stat"); if(tab && tab.dataset.f){ setFilter(tab.dataset.f); return; }
  const cell = e.target.closest(".cell"); if(cell){ goToWeek(+cell.dataset.w); return; }
  const head = e.target.closest("[data-toggle]");
  if(head){
    const i = +head.dataset.toggle, card = document.getElementById("w-"+i);
    const open = !card.classList.contains("open"); card.classList.toggle("open", open);
    state.ui.open[i] = open; saveState(); return;
  }
});
document.addEventListener("change", e=>{
  const t = e.target;
  if(t.matches(".task input[type=checkbox]")){
    if(t.checked) state.checks[t.dataset.id] = true; else delete state.checks[t.dataset.id];
    saveState(); updateProgressOnly(+t.dataset.id.split("-")[0]);
    if(state.ui.onlyOpen && t.checked) setTimeout(()=>{ renderWeeks(); }, 350);
    return;
  }
  if(t.dataset.ms){
    const o = state.ms[t.dataset.ms] = state.ms[t.dataset.ms] || {};
    if(t.dataset.k === "f") o.f = t.checked; else o[t.dataset.k] = t.value;
    saveState(); refreshDerived(); renderStats(); renderUpcoming(); renderStrip(); renderWeeks(); return;
  }
  if(t.dataset.per){
    const o = state.per[t.dataset.per] = state.per[t.dataset.per] || {};
    if(t.value) o[t.dataset.k] = t.value;
    saveState(); refreshDerived(); renderStrip(); renderWeeks(); return;
  }
});
const noteTimers = {};
document.addEventListener("input", e=>{
  const ta = e.target; if(!ta.matches("#weeks textarea")) return;
  const w = ta.dataset.w; state.notes[w] = state.notes[w] || {}; state.notes[w][ta.dataset.f] = ta.value;
  saveState();
  const s = document.getElementById("saved-"+w); s.textContent = "Kaydediliyor…";
  clearTimeout(noteTimers[w]);
  noteTimers[w] = setTimeout(()=>{ s.textContent = "✓ Kaydedildi · "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}); }, 500);
});

$("#btnNow").addEventListener("click", ()=>goToWeek(currentWeekIndex()));
$("#btnTheme").addEventListener("click", toggleTheme);
$("#btnExport").addEventListener("click", exportJSON);
$("#btnImport").addEventListener("click", ()=>$("#fileIn").click());
$("#fileIn").addEventListener("change", e=>{ const f = e.target.files[0]; if(f) handleImportFile(f); e.target.value = ""; });
$("#impCancel").addEventListener("click", ()=>{ pendingImport = null; $("#impDlg").close(); });
$("#impMerge").addEventListener("click", ()=>{ $("#impDlg").close(); doImport("merge"); });
$("#impReplace").addEventListener("click", ()=>{
  if(confirm("Bu tarayıcıdaki tüm tikler, notlar ve tarih ayarları silinip dosyadakiyle değiştirilecek. Emin misiniz?")){ $("#impDlg").close(); doImport("replace"); }
});
$("#btnExpand").addEventListener("click", ()=>{ WEEKS.forEach((w,i)=>state.ui.open[i]=true); saveState(); document.querySelectorAll(".week").forEach(c=>c.classList.add("open")); });
$("#btnCollapse").addEventListener("click", ()=>{ WEEKS.forEach((w,i)=>state.ui.open[i]=false); saveState(); document.querySelectorAll(".week").forEach(c=>c.classList.remove("open")); });
$("#onlyOpen").addEventListener("change", e=>{ state.ui.onlyOpen = e.target.checked; saveState(); renderWeeks(); });
$("#btnResetDates").addEventListener("click", ()=>{
  if(confirm("Tüm kilometre taşı ve sınav tarihleri varsayılana dönecek (tikler ve notlar korunur). Devam?")){ state.ms = {}; state.per = {}; saveState(); renderAll(); toast("↺ Tarihler sıfırlandı"); }
});

/* Varsayılan listeleri data.js'teki kaynak tablolardan üret */
const DEFAULT_BOM = (()=>{
  const out = {};
  Object.keys(BOM_SRC).forEach(c=>{
    let n = 0;
    out[c] = BOM_SRC[c].r.map(r=>({ id: c+"-"+(++n), p3d: false, name: r[0], cat: r[1], qty: r[2], price: r[3], err: r[4], spare: r[5], why: r[6] }))
      .concat(BOM_SRC[c].p.map(p=>({ id: c+"-"+(++n), p3d: true, name: p[0], cat: "3D Baskı", qty: p[1], g: p[2], err: p[3], spare: p[4], why: p[5] })));
  });
  return out;
})();

const DEFAULT_TEAM = (()=>{
  const out = {};
  Object.keys(TEAM_SRC).forEach(c=>{
    out[c] = TEAM_SRC[c].map((m,i)=>({ id: c+"-m"+(i+1), name: m[0], cls: m[1], dept: m[2], role: m[3], sk: m[4] }));
  });
  return out;
})();

/* =====================================================================
   13) ORTAK YARDIMCILAR (modüller)
   ===================================================================== */
const TL = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const NUMF = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
function money(n){ return TL.format(Math.round(n || 0)); }
function num(n){ return NUMF.format(Math.round(n || 0)); }
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function uid(p){ return p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function mergeById(local, inc){
  const map = new Map(local.map(x=>[x.id, x]));
  inc.forEach(x=>map.set(x.id, x));
  return Array.from(map.values());
}
function cleanCompLists(obj, prefix){
  const out = {};
  if(!obj || typeof obj !== "object") return out;
  Object.keys(obj).forEach(c=>{
    if(!COMPS[c] || !Array.isArray(obj[c])) return;
    out[c] = obj[c].filter(x=>x && typeof x === "object").map(x=>Object.assign({}, x, { id: x.id ? String(x.id) : uid(c+"-"+prefix) }));
  });
  return out;
}
function compTabsHTML(sel, attr, countFn){
  return Object.keys(COMPS).map(c=>
    '<button class="tab" role="tab" '+attr+'="'+c+'" aria-selected="'+(sel===c)+'"><span class="dot" style="background:var(--'+c+')"></span>'+
    COMPS[c].icon+" "+esc(COMPS[c].name)+(countFn ? '<span class="tab-n">'+countFn(c)+"</span>" : "")+"</button>").join("");
}
/* kpi(etiket, değer, alt yazı, sınıf, ikon, rozet) — rozet: [metin, "good"|"bad"|"mid"|"acc"] */
function kpi(lbl, val, sm, cls, icon, badge){
  return '<div class="kpi-c'+(cls ? " "+cls : "")+'">'+(icon ? '<span class="kic" aria-hidden="true">'+icon+"</span>" : "")+
    '<div class="lbl">'+lbl+'</div><div class="val">'+val+'</div><div class="sm">'+
    (badge ? '<span class="pill '+(badge[1] || "")+'">'+badge[0]+"</span>" : "")+"<span>"+(sm || "")+"</span></div></div>";
}

/* =====================================================================
   14) BÜTÇE & BOM
   ===================================================================== */
function bomList(c){ return Array.isArray(state.bom[c]) ? state.bom[c] : DEFAULT_BOM[c]; }
function bomEdit(c){ if(!Array.isArray(state.bom[c])) state.bom[c] = clone(DEFAULT_BOM[c]); return state.bom[c]; }
function filPrice(){ const v = +state.cfg.fil; return v > 0 ? v : 800; }
function itemCalc(it){
  const qty = Math.max(0, +it.qty || 0), err = Math.max(0, +it.err || 0), spare = Math.max(0, +it.spare || 0);
  const unit = it.p3d ? Math.max(0, +it.g || 0) * filPrice() / 1000 : Math.max(0, +it.price || 0);
  const net = qty * unit, res = net * err / 100;
  const grams = it.p3d ? qty * Math.max(0, +it.g || 0) : 0;
  return { unit, net, res, safe: net + res, grams, gramsSafe: grams * (1 + err / 100), spare, spareCost: spare * unit };
}
function bomTotals(c){
  const t = { net:0, res:0, safe:0, rNet:0, rSafe:0, pNet:0, pSafe:0, grams:0, gramsSafe:0, spare:0, spareCost:0, nR:0, nP:0, cats:{} };
  bomList(c).forEach(it=>{
    const k = itemCalc(it);
    t.net += k.net; t.res += k.res; t.safe += k.safe; t.spare += k.spare; t.spareCost += k.spareCost;
    if(it.p3d){ t.nP++; t.pNet += k.net; t.pSafe += k.safe; t.grams += k.grams; t.gramsSafe += k.gramsSafe; }
    else { t.nR++; t.rNet += k.net; t.rSafe += k.safe; }
    const cat = it.p3d ? "3D Baskı" : (it.cat || "Diğer");
    const o = t.cats[cat] = t.cats[cat] || { n:0, net:0, res:0, safe:0 };
    o.n++; o.net += k.net; o.res += k.res; o.safe += k.safe;
  });
  return t;
}
function riskCls(v){ v = +v || 0; return v >= 30 ? " r-hi" : v >= 20 ? " r-md" : ""; }
function riskPill(v){ v = +v || 0; return v >= 30 ? '<span class="pill bad">Yüksek risk</span>' : v >= 20 ? '<span class="pill mid">Orta risk</span>' : '<span class="pill good">Düşük risk</span>'; }
/* Sıralama: state.ui.bomSort = { k: anahtar, d: 1 | -1 } — yalnızca görüntüleme sırasını değiştirir */
function sortVal(it, k){
  if(k === "name") return String(it.name || "");
  if(k === "net" || k === "safe" || k === "grams") return itemCalc(it)[k];
  return +it[k] || 0;
}
function sortItems(arr){
  const s = state.ui.bomSort; if(!s || !s.k) return arr;
  return arr.slice().sort((a,b)=>{
    const x = sortVal(a, s.k), y = sortVal(b, s.k);
    return (typeof x === "string" ? x.localeCompare(y, "tr") : x - y) * s.d;
  });
}
function thS(label, key, cls, style){
  const s = state.ui.bomSort, on = key && s && s.k === key;
  return "<th"+(cls ? ' class="'+cls+(on ? " sorted" : "")+'"' : (on ? ' class="sorted"' : ""))+(style ? ' style="'+style+'"' : "")+
    (key ? ' data-sort="'+key+'" title="Sıralamak için tıklayın"' : "")+">"+label+
    (key ? '<span class="sarr">'+(on ? (s.d > 0 ? "▲" : "▼") : "↕")+"</span>" : "")+"</th>";
}
function safeCellHTML(k){ return "<b>"+money(k.safe)+"</b><small>+"+money(k.res)+" hata payı</small>"; }
function grCellHTML(k){ return "<b>"+num(k.grams)+" g</b><small>fire dahil "+num(k.gramsSafe)+" g</small>"; }
function spareSubHTML(k){ return k.spare ? "≈ "+money(k.spareCost) : "—"; }

function bomRowHTML(it){
  const k = itemCalc(it);
  const numIn = (key, val, step, lbl, extra) => '<td><input class="cin num'+(extra || "")+'" type="number" min="0" step="'+step+'" data-bk="'+key+'" value="'+(+val || 0)+'" aria-label="'+lbl+'"></td>';
  const name = '<td><input class="cin" data-bk="name" value="'+esc(it.name || "")+'" aria-label="Parça adı">'+(it.p3d ? '<span class="b3d">🖨️ 3D Baskı Üretilebilir</span>' : "")+"</td>";
  const err = '<td><input class="cin num'+riskCls(it.err)+'" type="number" min="0" step="5" data-bk="err" value="'+(+it.err || 0)+'" aria-label="Hata payı yüzdesi">'+
    '<div class="k-risk">'+riskPill(it.err)+"</div></td>";
  const spare = '<td><input class="cin num" type="number" min="0" step="1" data-bk="spare" value="'+(+it.spare || 0)+'" aria-label="Yedek adet önerisi"><small class="sub num k-spc">'+spareSubHTML(k)+"</small></td>";
  const why = '<td><textarea class="cin" rows="2" data-bk="why" aria-label="Hata payı sebebi">'+esc(it.why || "")+"</textarea></td>";
  const safe = '<td class="calc num k-safe">'+safeCellHTML(k)+"</td>";
  const del = '<td><button class="icon-btn" data-bdel title="Satırı sil" aria-label="Satırı sil">✕</button></td>';
  if(it.p3d){
    return '<tr data-id="'+esc(it.id)+'">'+name+numIn("qty", it.qty, 1, "Adet")+numIn("g", it.g, 5, "Gram/adet")+
      '<td class="calc num k-gr">'+grCellHTML(k)+'</td><td class="calc num k-unit">'+money(k.unit)+'</td><td class="calc num k-net">'+money(k.net)+"</td>"+
      err+spare+why+safe+del+"</tr>";
  }
  const cats = BOM_CATS.indexOf(it.cat) < 0 && it.cat ? BOM_CATS.concat([it.cat]) : BOM_CATS;
  const catSel = '<td><select class="cin" data-bk="cat" aria-label="Kategori">'+cats.map(x=>'<option'+(x===it.cat?" selected":"")+">"+esc(x)+"</option>").join("")+"</select></td>";
  return '<tr data-id="'+esc(it.id)+'">'+name+catSel+numIn("qty", it.qty, 1, "Adet")+numIn("price", it.price, 10, "Birim fiyat")+
    '<td class="calc num k-net">'+money(k.net)+"</td>"+err+spare+why+safe+del+"</tr>";
}

function renderBom(){
  const c = state.ui.bomTab, list = bomList(c);
  $("#bomTabs").innerHTML = compTabsHTML(c, "data-bt", x=>bomList(x).length+" kalem");
  const fp = $("#filPrice"); if(document.activeElement !== fp) fp.value = filPrice();
  const ready = sortItems(list.filter(i=>!i.p3d)), print = sortItems(list.filter(i=>i.p3d));
  $("#bomReady").innerHTML =
    "<thead><tr>"+thS("Parça","name","","min-width:230px")+thS("Kategori","","","width:130px")+thS("Adet","qty","num","width:76px")+thS("Birim Fiyat ₺","price","num","width:120px")+
    thS("Net Maliyet","net","num")+thS("Hata Payı %","err","num","width:110px")+thS("Yedek Önerisi","spare","num","width:100px")+thS("Hata Payı Sebebi","","","min-width:250px")+
    thS("Güvenli Maliyet","safe","num")+"<th></th></tr></thead><tbody>"+
    (ready.length ? ready.map(bomRowHTML).join("") : '<tr><td colspan="10" class="empty">Henüz hazır parça yok — "Parça Ekle" ile ekleyin.</td></tr>')+
    '</tbody><tfoot><tr><td colspan="4">Hazır bileşenler toplamı</td><td class="num" id="rNet"></td><td colspan="3"></td><td class="num" id="rSafe"></td><td></td></tr></tfoot>';
  $("#bomPrint").innerHTML =
    "<thead><tr>"+thS("Parça","name","","min-width:250px")+thS("Adet","qty","num","width:76px")+thS("Gram / Adet","g","num","width:100px")+thS("Toplam Filament","grams","num")+
    thS("Birim Maliyet","","num")+thS("Net Maliyet","net","num")+thS("Fire Payı %","err","num","width:110px")+thS("Yedek Baskı","spare","num","width:100px")+
    thS("Hata Payı Sebebi","","","min-width:240px")+thS("Güvenli Maliyet","safe","num")+"<th></th></tr></thead><tbody>"+
    (print.length ? print.map(bomRowHTML).join("") : '<tr><td colspan="11" class="empty">Henüz 3D baskı parçası yok.</td></tr>')+
    '</tbody><tfoot><tr><td colspan="3">3D baskı toplamı</td><td class="num" id="pGr"></td><td></td><td class="num" id="pNet"></td><td colspan="3"></td><td class="num" id="pSafe"></td><td></td></tr></tfoot>';
  renderBomTotals();
}

function renderBomTotals(){
  const c = state.ui.bomTab, t = bomTotals(c);
  const avg = t.net ? Math.round(t.res * 100 / t.net) : 0;
  const cover = t.res >= t.spareCost;
  $("#bomKpis").innerHTML = [
    kpi("Net Maliyet", money(t.net), "Hazır "+money(t.rNet)+" · 3D "+money(t.pNet), "", "🧾"),
    kpi("Hata Payı Rezervi", money(t.res), "ağırlıklı ortalama", "", "⚠️", ["%"+avg, avg >= 25 ? "bad" : avg >= 15 ? "mid" : "good"]),
    kpi("Güvenli Toplam Bütçe", money(t.safe), "net + hata payları", "hl", "🛡️", ["+"+money(t.res), "acc"]),
    kpi("3D Baskı Filament", num(t.grams)+" g", "fire dahil "+num(t.gramsSafe)+" g · "+money(t.pSafe), "", "🖨️"),
    kpi("Önerilen Yedekler", t.spare+" adet", "≈ "+money(t.spareCost), cover ? "" : "warn", "🔁", cover ? ["Rezerv yeterli", "good"] : ["Rezerv yetmiyor", "bad"])
  ].join("");
  $("#rCount").textContent = t.nR+" kalem";
  const set = (id, h) => { const el = document.getElementById(id); if(el) el.innerHTML = h; };
  set("rNet", money(t.rNet)); set("rSafe", money(t.rSafe));
  set("pGr", num(t.grams)+" g"); set("pNet", money(t.pNet)); set("pSafe", money(t.pSafe));
  const cats = Object.keys(t.cats).sort((a,b)=>t.cats[b].safe - t.cats[a].safe);
  $("#bomCats").innerHTML = cats.length ? cats.map(k=>{
    const o = t.cats[k], p = t.safe ? Math.round(o.safe * 100 / t.safe) : 0;
    return '<div class="cat-row"><span>'+(k==="3D Baskı" ? "🖨️ " : "")+esc(k)+' <span class="muted">('+o.n+')</span></span>'+
      '<div class="bar"><i style="width:'+p+'%;background:var(--'+c+')"></i></div>'+
      '<span class="v">'+money(o.safe)+' <small>%'+p+" · +"+money(o.res)+"</small></span></div>";
  }).join("") : '<div class="empty">Liste boş.</div>';
  let grand = 0;
  $("#bomAll").innerHTML = Object.keys(COMPS).map(x=>{
    const s = bomTotals(x).safe; grand += s;
    return "<li><span>"+COMPS[x].icon+" "+esc(COMPS[x].full)+"</span><span>"+money(s)+"</span></li>";
  }).join("")+"<li><span>4 takım güvenli bütçe toplamı</span><span>"+money(grand)+"</span></li>";
}

function updateBomRow(tr, it){
  const k = itemCalc(it);
  const q = s => tr.querySelector(s);
  if(q(".k-net")) q(".k-net").textContent = money(k.net);
  if(q(".k-unit")) q(".k-unit").textContent = money(k.unit);
  if(q(".k-gr")) q(".k-gr").innerHTML = grCellHTML(k);
  if(q(".k-safe")) q(".k-safe").innerHTML = safeCellHTML(k);
  if(q(".k-spc")) q(".k-spc").textContent = spareSubHTML(k);
  const e = q('[data-bk="err"]'); if(e) e.className = "cin num"+riskCls(it.err);
  if(q(".k-risk")) q(".k-risk").innerHTML = riskPill(it.err);
}

function openPartDlg(){
  const f = $("#partForm"); f.reset();
  $("#partComp").textContent = "— "+COMPS[state.ui.bomTab].full;
  $("#pcat").innerHTML = BOM_CATS.map(x=>"<option>"+esc(x)+"</option>").join("");
  syncPartType(true);
  $("#partDlg").showModal(); $("#pname").focus();
}
function syncPartType(resetErr){
  const f = $("#partForm"), p3d = f.elements.ptype.value === "p";
  f.querySelectorAll("[data-only]").forEach(el=>{ el.hidden = el.dataset.only !== (p3d ? "p" : "r"); });
  if(resetErr) f.elements.perr.value = p3d ? 35 : 15;
}

/* =====================================================================
   15) EKİP & YETKİNLİK
   ===================================================================== */
function teamList(c){ return Array.isArray(state.team[c]) ? state.team[c] : DEFAULT_TEAM[c]; }
function teamEdit(c){ if(!Array.isArray(state.team[c])) state.team[c] = clone(DEFAULT_TEAM[c]); return state.team[c]; }
function skillKeys(sk){ sk = sk || {}; return Object.keys(SKILLS).filter(k=>+sk[k] > 0).sort((a,b)=>sk[b] - sk[a]); }
function skillTexts(sk){ return skillKeys(sk).map(k=>SK_LV[sk[k]]+" "+SKILLS[k].n+" Yetkinliği"); }
function memberLine(m){
  return (m.name || "—")+" \\ "+((CLASSES[m.cls] || m.cls || "")+" "+(m.dept || "")).trim()+" \\ "+(skillTexts(m.sk).join(", ") || "Yetkinlik girilmedi");
}
function initials(n){ return String(n || "?").trim().split(/\s+/).map(w=>w[0] || "").slice(0,2).join("").toLocaleUpperCase("tr-TR"); }
function skillDist(c){
  const d = {}; Object.keys(SKILLS).forEach(k=>d[k] = { n:0, 1:0, 2:0, 3:0 });
  teamList(c).forEach(m=>Object.keys(SKILLS).forEach(k=>{ const l = +(m.sk || {})[k] || 0; if(l > 0){ d[k].n++; d[k][l]++; } }));
  return d;
}

function renderTeam(){
  const c = state.ui.teamTab, list = teamList(c), d = skillDist(c);
  $("#teamTabs").innerHTML = compTabsHTML(c, "data-tt", x=>teamList(x).length+" üye");
  const sum = Object.keys(SKILLS).reduce((a,k)=>a + d[k].n, 0);
  const gaps = Object.keys(SKILLS).filter(k=>d[k][2] + d[k][3] === 0)
    .map(k=>"<li>⚠️ <b>"+SKILLS[k].n+"</b> alanında orta/yüksek düzey üye yok — mentor desteği veya yeni üye alımı önerilir.</li>");
  $("#teamSummary").innerHTML =
    '<h2 style="margin:0">🧩 Yetkinlik Dağılımı — '+COMPS[c].icon+" "+esc(COMPS[c].full)+' <span class="muted" style="font-weight:400;font-size:12px">'+list.length+" üye · "+sum+" yetkinlik kaydı</span></h2>"+
    '<div class="sk-bar" role="img" aria-label="Yetkinlik dağılımı">'+(sum ? Object.keys(SKILLS).map(k=>d[k].n ?
      '<i style="width:'+(d[k].n * 100 / sum)+'%;background:var(--sk-'+k+')" title="'+SKILLS[k].n+": "+d[k].n+'"></i>' : "").join("") : "")+"</div>"+
    '<div class="sk-stats">'+Object.keys(SKILLS).map(k=>
      '<div class="sk-stat" style="border-left-color:var(--sk-'+k+')">'+SKILLS[k].i+" "+SKILLS[k].n+"<b>"+d[k].n+'</b><span class="muted">Yüksek '+d[k][3]+" · Orta "+d[k][2]+" · Başlangıç "+d[k][1]+"</span></div>").join("")+"</div>"+
    '<ul class="gaps">'+(gaps.length ? gaps.join("") : '<li class="ok">✓ Dört alanın hepsinde en az bir orta/yüksek düzey üye var.</li>')+"</ul>";
  const sorted = list.slice().sort((a,b)=>Math.max(0, ...Object.values(b.sk || {})) - Math.max(0, ...Object.values(a.sk || {})));
  const odd = sorted.length % 2 === 1;
  $("#members").innerHTML = sorted.map((m, idx)=>{
    const keys = skillKeys(m.sk), main = keys[0];
    const chips = keys.map(k=>{ const l = +m.sk[k];
      return '<span class="skc"><i class="skd" style="background:var(--sk-'+k+')"></i>'+SKILLS[k].i+" "+SKILLS[k].n+' <span class="lvd">'+"●".repeat(l)+"○".repeat(3-l)+'</span><span class="lvt">'+SK_LV[l].split(" ")[0]+"</span></span>"; }).join("");
    const avStyle = "";
    return '<article class="card mem'+(odd && idx === sorted.length - 1 ? " span2" : "")+'"><div class="mem-top"><div class="av"'+avStyle+">"+esc(initials(m.name))+"</div><div>"+
      '<div class="nm">'+esc(m.name)+'</div><div class="dp">'+esc(((CLASSES[m.cls] || m.cls || "")+" · "+(m.dept || "")))+"</div>"+
      (m.role ? '<span class="rl">'+esc(m.role)+"</span>" : "")+"</div>"+
      '<div class="mem-act"><button class="icon-btn" data-medit="'+esc(m.id)+'" title="Düzenle" aria-label="Düzenle">✏️</button><button class="icon-btn" data-mdel="'+esc(m.id)+'" title="Sil" aria-label="Sil">🗑️</button></div></div>'+
      '<div class="skl">'+(chips || '<span class="muted" style="font-size:12px">Yetkinlik girilmedi</span>')+"</div>"+
      '<div class="fmt">'+esc(memberLine(m))+
        '<div class="mnote"><label for="mn-'+esc(m.id)+'">📝 Not</label>'+
        '<textarea id="mn-'+esc(m.id)+'" rows="2" data-mnote="'+esc(m.id)+'" placeholder="Bu üyeye not yazın… (görev, hatırlatma, toplantı notu)">'+esc(m.note || "")+"</textarea>"+
        '<small class="mnote-st" aria-live="polite"></small></div></div></article>';
  }).join("")+'<button class="card mem add" data-madd><span><b>Takıma yeni biri mi katıldı?</b><br><span class="muted" style="font-size:12.5px">'+
    esc(COMPS[c].full)+' kadrosuna ad, sınıf/bölüm ve yetkinlik bilgisiyle ekleyin.</span></span><span class="btn primary">＋ Yeni Üye Ekle</span></button>';
}

function openMemberDlg(id){
  const f = $("#memForm"), c = state.ui.teamTab; f.reset();
  $("#mcls").innerHTML = Object.keys(CLASSES).map(k=>'<option value="'+k+'"'+(k==="1"?" selected":"")+">"+CLASSES[k]+"</option>").join("");
  Object.keys(SKILLS).forEach(k=>{ $("#sk_"+k).innerHTML = '<option value="0">— Yok</option>'+[1,2,3].map(l=>'<option value="'+l+'">'+SK_LV[l]+"</option>").join(""); });
  f.elements.mid.value = id || "";
  $("#memTitle").textContent = (id ? "Üyeyi Düzenle" : "Yeni Üye Ekle")+" — "+COMPS[c].full;
  $("#memSubmit").textContent = id ? "Değişiklikleri Kaydet" : "Takıma Ekle";
  if(id){
    const m = teamList(c).find(x=>x.id === id); if(!m) return;
    f.elements.mname.value = m.name || ""; f.elements.mcls.value = m.cls || "1";
    f.elements.mdept.value = m.dept || ""; f.elements.mrole.value = m.role || "";
    f.elements.mnote.value = m.note || "";
    Object.keys(SKILLS).forEach(k=>{ f.elements["sk_"+k].value = String(+(m.sk || {})[k] || 0); });
  }
  updateMemPreview();
  $("#memDlg").showModal(); $("#mname").focus();
}
function readMemForm(){
  const f = $("#memForm"), sk = {};
  Object.keys(SKILLS).forEach(k=>{ const v = +f.elements["sk_"+k].value; if(v > 0) sk[k] = v; });
  return { name: f.elements.mname.value.trim(), cls: f.elements.mcls.value, dept: f.elements.mdept.value.trim(), role: f.elements.mrole.value.trim(), note: f.elements.mnote.value.trim(), sk };
}
function updateMemPreview(){
  const m = readMemForm();
  $("#memPreview").textContent = "Önizleme: "+memberLine(Object.assign({}, m, { name: m.name || "Ad Soyad", dept: m.dept || "Bölüm" }))+
    (m.note ? "\n📝 Not: "+m.note : "");
}

/* =====================================================================
   16) ANA SAYFA
   ===================================================================== */
function compProgress(c){
  let ids = []; WEEKS.forEach((w,i)=>{ ids = ids.concat(weekTasks(i, [c])); });
  const d = countDone(ids); return { d, n: ids.length, p: ids.length ? Math.round(d * 100 / ids.length) : 0 };
}
function nextDeadline(c){
  const t = today();
  return MS.filter(m=>(c ? m.c === c : m.c !== "ortak") && (m.k === "deadline" || m.k === "final") && m.ed >= t).sort((a,b)=>a.sd - b.sd)[0];
}
function dueText(m){ const d = daysBetween(today(), m.sd); return d > 0 ? d+" gün kaldı" : d === 0 ? "Bugün" : "Sürüyor"; }

function renderHome(){
  const t = today(), comps = Object.keys(COMPS);
  let all = []; WEEKS.forEach((w,i)=>{ all = all.concat(weekTasks(i, ["gen"].concat(comps))); });
  const done = countDone(all), pct = all.length ? Math.round(done * 100 / all.length) : 0;
  let budget = 0, net = 0, parts = 0, printParts = 0, members = 0;
  const skillTot = { y:0, m:0, e:0, r:0 };
  comps.forEach(c=>{
    const bt = bomTotals(c); budget += bt.safe; net += bt.net; parts += bt.nR + bt.nP; printParts += bt.nP;
    members += teamList(c).length;
    const d = skillDist(c); Object.keys(skillTot).forEach(k=>skillTot[k] += d[k].n);
  });
  const nd = nextDeadline(null), cur = currentWeekIndex(), started = seasonStarted();
  const seasonTxt = started ? "Sezon haftası: H"+(cur+1)+" / "+WEEKS.length : "Kick-off'a "+daysBetween(t, KICKOFF)+" gün (8 Aralık Salı)";
  const curW = WEEKS[started ? cur : 0];

  const compCards = comps.map(c=>{
    const pr = compProgress(c), m = nextDeadline(c), bt = bomTotals(c), n = teamList(c).length;
    return '<div class="card hcomp" style="--c:var(--'+c+')">'+
      '<div class="hd"><b>'+COMPS[c].icon+" "+esc(COMPS[c].full)+'</b><span class="chip c-'+c+'">'+esc(COMPS[c].name)+"</span></div>"+
      '<div class="big">%'+pr.p+' <span class="muted" style="font-size:12px;font-weight:500">'+pr.d+"/"+pr.n+" görev</span></div>"+
      '<div class="bar"><i style="width:'+pr.p+"%;background:var(--"+c+')"></i></div>'+
      '<div class="hrow"><span>⏰ Yaklaşan teslim</span><span>'+(m ? esc(m.l)+' <span class="muted" style="font-weight:400">· '+fmtRange(m.sd, m.ed, true)+" · "+dueText(m)+(m.firm ? "" : " · tahmini")+"</span>" : "—")+"</span></div>"+
      '<div class="hrow"><span>💰 Tahmini bütçe</span><span>'+money(bt.safe)+' <span class="muted" style="font-weight:400">hata payı dahil · net '+money(bt.net)+"</span></span></div>"+
      '<div class="hrow"><span>👥 Üye sayısı</span><span>'+n+" üye</span></div>"+
      '<div class="hlinks"><a href="#/takvim" data-hc="'+c+'" data-to="takvim">📅 Takvim</a><a href="#/butce" data-hc="'+c+'" data-to="butce">💰 BOM</a><a href="#/ekip" data-hc="'+c+'" data-to="ekip">👥 Ekip</a></div></div>';
  }).join("");

  $("#vHome").innerHTML =
    '<section class="hero">'+
      '<span class="eyebrow"><i></i>Sezon 2026–2027 · '+esc(seasonTxt)+"</span>"+
      '<h2>TEKNOFEST 2027<br>hazırlık merkezi</h2>'+
      "<p>İDA, İHA, İKA ve Model Uydu takımlarının sprint takvimi, bütçesi ve ekip kadrosu tek yerde. Bugün "+fmt(t, true)+".</p>"+
      '<div class="cta"><a class="btn primary" href="#/takvim">📅 Bu haftanın sprintine git</a><a class="btn" href="#/butce">💰 Bütçeyi incele</a><a class="btn" href="#/ekip">👥 Ekibi gör</a></div>'+
      '<div class="chips">'+comps.map(c=>'<span class="chip c-'+c+'">'+COMPS[c].icon+" "+esc(COMPS[c].full)+"</span>").join("")+"</div>"+
    "</section>"+
    '<section class="kpis k4" style="margin-top:16px">'+
      kpi("Toplam Görev İlerlemesi", "%"+pct, "tüm takımlar", "hl", "✅", [done+" / "+all.length+" görev", "acc"])+
      kpi("En Yakın Teslim", nd ? dueText(nd) : "—", nd ? esc((COMPS[nd.c] ? COMPS[nd.c].name+": " : "")+nd.l) : "Sezon tamamlandı", "", "⏰",
        nd ? [fmtRange(nd.sd, nd.ed, false)+(nd.firm ? "" : " · tahmini"), daysBetween(t, nd.sd) <= 14 ? "bad" : daysBetween(t, nd.sd) <= 30 ? "mid" : ""] : null)+
      kpi("4 Takım Güvenli Bütçe", money(budget), "net "+money(net), "", "💰", ["+"+money(budget - net)+" pay", "mid"])+
      kpi("Toplam Üye", members+" üye", "💻 "+skillTot.y+" · ⚙️ "+skillTot.m+" · 🔌 "+skillTot.e+" · 📝 "+skillTot.r, "", "👥")+
    "</section>"+
    '<div class="sec-t">Modüller <small>Bir modüle geçmek için karta tıklayın</small></div><section class="mods">'+
      '<a class="card mod" href="#/takvim" ><div class="art"><span class="tile">📅</span></div><div class="body">'+
        '<span class="num-t">01 / Takvim</span><h3>Yarışma Hazırlık & Sprint Takvimi</h3>'+
        "<p>43 haftalık sprint planı, kilometre taşları, sınav dönemleri, görev tikleri ve haftalık notlar.</p>"+
        '<div class="kpi">%'+pct+"<small>Bu hafta: H"+((started ? cur : 0)+1)+" — "+esc(curW.th)+"</small></div>"+
        '<span class="go">Takvime git <span>→</span></span></div></a>'+
      '<a class="card mod" href="#/butce" ><div class="art"><span class="tile">💰</span></div><div class="body">'+
        '<span class="num-t">02 / Bütçe</span><h3>Bütçe, Malzeme Seçimi (BOM) & Hata Payı Analizi</h3>'+
        "<p>Parça bazında maliyet, parçaya özel fire payı ve gerekçesi, yedek önerisi, 3D baskı filament hesabı.</p>"+
        '<div class="kpi">'+money(budget)+"<small>"+parts+" kalem · "+printParts+" tanesi 3D baskıyla üretilebilir</small></div>"+
        '<span class="go">Bütçeye git <span>→</span></span></div></a>'+
      '<a class="card mod" href="#/ekip" ><div class="art"><span class="tile">👥</span></div><div class="body">'+
        '<span class="num-t">03 / Ekip</span><h3>Ekip Kadrosu & Yetkinlik Matrisi</h3>'+
        "<p>Takım kadroları, sınıf/bölüm bilgisi, alan bazlı yetkinlik seviyeleri ve eksik yetkinlik uyarıları.</p>"+
        '<div class="kpi">'+members+" üye<small>💻 Yazılım "+skillTot.y+" · ⚙️ Mekanik "+skillTot.m+" · 🔌 Elektronik "+skillTot.e+" · 📝 Rapor "+skillTot.r+"</small></div>"+
        '<span class="go">Ekibe git <span>→</span></span></div></a>'+
    "</section>"+
    '<div class="sec-t">Yarışma Özetleri <small>İlerleme, yaklaşan teslim, bütçe ve kadro</small></div><section class="hgrid">'+compCards+"</section>";
}

/* =====================================================================
   17) SAYFA YÖNLENDİRME (hash tabanlı SPA)
   #/ → Ana Sayfa · #/takvim · #/butce · #/ekip
   ===================================================================== */
const ROUTES = { home: "Ana Sayfa", takvim: "Sprint Takvimi", butce: "Bütçe & BOM", ekip: "Ekip & Yetkinlik" };
function currentRoute(){ const h = location.hash.replace(/^#\/?/, "").split(/[?/]/)[0]; return ROUTES[h] && h !== "home" ? h : "home"; }
function showRoute(scroll){
  const r = currentRoute();
  document.querySelectorAll(".view").forEach(v=>{ v.hidden = v.dataset.view !== r; });
  document.querySelectorAll(".nav-btn").forEach(a=>{ if(a.dataset.route === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  document.title = "TEKNOFEST 2027 Takip — "+ROUTES[r];
  if(r === "home") renderHome();
  else if(r === "takvim"){ renderStats(); renderUpcoming(); }
  else if(r === "butce") renderBom();
  else if(r === "ekip") renderTeam();
  if(scroll) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", ()=>showRoute(true));

/* =====================================================================
   18) MODÜL OLAYLARI
   ===================================================================== */
document.addEventListener("click", e=>{
  const t = e.target;
  const hc = t.closest("[data-hc]");
  if(hc){
    const c = hc.dataset.hc, to = hc.dataset.to;
    if(to === "takvim") state.ui.filter = c; else if(to === "butce") state.ui.bomTab = c; else if(to === "ekip") state.ui.teamTab = c;
    saveState(); if(to === "takvim") renderAll();
    return; // bağlantının kendisi sayfayı değiştirir
  }
  const bt = t.closest("[data-bt]"); if(bt){ state.ui.bomTab = bt.dataset.bt; saveState(); renderBom(); return; }
  const th = t.closest("th[data-sort]");
  if(th){
    const k = th.dataset.sort, s = state.ui.bomSort;
    // 1. tık: artan · 2. tık: azalan · 3. tık: varsayılan sıra
    state.ui.bomSort = !s || s.k !== k ? { k, d: 1 } : s.d > 0 ? { k, d: -1 } : null;
    saveState(); renderBom(); return;
  }
  const tt = t.closest("[data-tt]"); if(tt){ state.ui.teamTab = tt.dataset.tt; saveState(); renderTeam(); return; }
  const bd = t.closest("[data-bdel]");
  if(bd){
    const tr = bd.closest("tr[data-id]"), c = state.ui.bomTab, list = bomEdit(c);
    const i = list.findIndex(x=>x.id === tr.dataset.id); if(i < 0) return;
    if(!confirm("“"+list[i].name+"” satırı silinsin mi?")) return;
    list.splice(i, 1); saveState(); renderBom(); toast("🗑️ Parça silindi"); return;
  }
  if(t.closest("[data-madd]")){ openMemberDlg(null); return; }
  const me = t.closest("[data-medit]"); if(me){ openMemberDlg(me.dataset.medit); return; }
  const md = t.closest("[data-mdel]");
  if(md){
    const c = state.ui.teamTab, list = teamEdit(c), i = list.findIndex(x=>x.id === md.dataset.mdel); if(i < 0) return;
    if(!confirm(list[i].name+" "+COMPS[c].name+" takımından çıkarılsın mı?")) return;
    list.splice(i, 1); saveState(); renderTeam(); toast("Üye çıkarıldı"); return;
  }
  const cl = t.closest("[data-close]"); if(cl){ cl.closest("dialog").close(); return; }
});

document.addEventListener("input", e=>{
  const t = e.target;
  if(t.dataset.bk){
    const tr = t.closest("tr[data-id]"); if(!tr) return;
    const it = bomEdit(state.ui.bomTab).find(x=>x.id === tr.dataset.id); if(!it) return;
    it[t.dataset.bk] = t.type === "number" ? (t.value === "" ? 0 : Math.max(0, +t.value)) : t.value;
    saveState(); updateBomRow(tr, it); renderBomTotals(); return;
  }
  if(t.dataset.mnote){
    // Üye kartındaki not alanı: yazdıkça kaydedilir (kart yeniden çizilmez, imleç kaybolmaz)
    const m = teamEdit(state.ui.teamTab).find(x=>x.id === t.dataset.mnote); if(!m) return;
    m.note = t.value; saveState();
    const st = t.parentElement.querySelector(".mnote-st");
    if(st){ st.textContent = "Kaydediliyor…"; clearTimeout(t._nt); t._nt = setTimeout(()=>{ st.textContent = "✓ Kaydedildi"; }, 500); }
    return;
  }
  if(t.id === "filPrice"){
    if(+t.value > 0){ state.cfg.fil = +t.value; saveState(); renderBom(); }
    return;
  }
});

$("#btnAddPart").addEventListener("click", openPartDlg);
$("#partForm").addEventListener("change", e=>{ if(e.target.name === "ptype") syncPartType(true); });
$("#partForm").addEventListener("submit", e=>{
  e.preventDefault();
  const f = e.target, p3d = f.elements.ptype.value === "p", c = state.ui.bomTab;
  const name = f.elements.pname.value.trim(); if(!name){ f.elements.pname.focus(); return; }
  const it = { id: uid(c+"-p"), p3d, name, cat: p3d ? "3D Baskı" : f.elements.pcat.value,
    qty: Math.max(0, +f.elements.pqty.value || 0), err: Math.max(0, +f.elements.perr.value || 0),
    spare: Math.max(0, +f.elements.pspare.value || 0), why: f.elements.pwhy.value.trim() };
  if(p3d) it.g = Math.max(0, +f.elements.pg.value || 0); else it.price = Math.max(0, +f.elements.pprice.value || 0);
  bomEdit(c).push(it); saveState(); $("#partDlg").close(); renderBom();
  toast("✅ "+name+" "+COMPS[c].name+" listesine eklendi");
});
$("#btnBomReset").addEventListener("click", ()=>{
  const c = state.ui.bomTab;
  if(confirm(COMPS[c].full+" malzeme listesi varsayılana dönecek; eklediğiniz/düzenlediğiniz satırlar silinecek. Devam?")){ delete state.bom[c]; saveState(); renderBom(); toast("↺ Liste sıfırlandı"); }
});

$("#memForm").addEventListener("input", updateMemPreview);
$("#memForm").addEventListener("change", updateMemPreview);
$("#memForm").addEventListener("submit", e=>{
  e.preventDefault();
  const m = readMemForm(), c = state.ui.teamTab, id = e.target.elements.mid.value;
  if(!m.name){ $("#mname").focus(); return; }
  const list = teamEdit(c);
  if(id){ const ex = list.find(x=>x.id === id); if(ex) Object.assign(ex, m); toast("✅ "+m.name+" güncellendi"); }
  else { list.push(Object.assign({ id: uid(c+"-m") }, m)); toast("✅ "+m.name+" "+COMPS[c].name+" takımına eklendi"); }
  saveState(); $("#memDlg").close(); renderTeam();
});

/* =====================================================================
   19) BAŞLAT
   ===================================================================== */
loadState();
applyTheme();
$("#onlyOpen").checked = !!state.ui.onlyOpen;
renderAll();
showRoute(false);
