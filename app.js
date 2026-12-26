"use strict";
const D = window.QUEST_DATA;
const engine=window.QUEST_DRAW;
let spawnEntries=[],spawnIds=[],lootIds=[],vaultIds=[];
const abominationFigures=D.abominations.flatMap(key=>Array.from({length:D.monsters[key].stock},(_,i)=>({id:key+"-"+i,key,index:i})));
const abominationIds=abominationFigures.map(f=>f.id);
D.loot=[];D.vault=[];D.starting=[];
const $ = id => document.getElementById(id);
const KEY = "compagnon-quete-v1";
const defaults = {xp:0, players:4, sound:true, result:null, spawnPile:[], lootPile:[], vaultPile:[], abominationPile:[], spawnVersion:null, lootVersion:null};
let state = {...defaults};
try { const stored=JSON.parse(localStorage.getItem(KEY)); if(stored) state={...state,...stored}; } catch {}
state.xp = Number.isSafeInteger(state.xp) && state.xp>=0 ? Math.min(state.xp,999999) : 0;
state.players = Number.isInteger(state.players) && state.players>=1 && state.players<=6 ? state.players : 4;
state.sound = state.sound !== false;
let audioContext, toastTimer;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}}
function levelFor(xp=state.xp,players=state.players){
  let level=0;
  D.levels.forEach((v,i)=>{if(xp>=v.threshold*players)level=i;});
  return level;
}
function renderXP(){
  const level=levelFor(), data=D.levels[level], next=D.levels[level+1], threshold=data.threshold*state.players;
  document.body.dataset.level=String(level);
  document.querySelector('meta[name=theme-color]').content=data.theme;
  $("level-name").textContent="Niveau "+data.name;
  $("players-label").textContent=state.players+" joueur"+(state.players>1?"s":"");
  $("xp-value").textContent=state.xp;
  $("minus").disabled=state.xp===0;
  if(next){
    const target=next.threshold*state.players;
    $("progress-fill").style.width=Math.max(0,Math.min(100,(state.xp-threshold)/(target-threshold)*100))+"%";
    $("next-level").textContent="Prochain niveau : "+next.name;
    $("next-xp").textContent=state.xp+" / "+target+" XP";
  }else{
    $("progress-fill").style.width="100%";
    $("next-level").textContent="Niveau maximal";
    $("next-xp").textContent=state.xp+" XP";
  }
  $("danger-track").replaceChildren(...D.levels.map((v,i)=>{
    const span=document.createElement("span"); span.className="danger-segment"+(i<=level?" reached":"")+(i===level?" current":"");
    span.style.background=v.color; return span;
  }));
}
function renderSound(){
  $("sound").setAttribute("aria-pressed",state.sound);
  $("sound").setAttribute("aria-label",state.sound?"Désactiver le son":"Activer le son");
  $("sound").title=state.sound?"Son activé":"Son désactivé";
  $("sound").firstElementChild.textContent=state.sound?"♪":"♪̸";
  $("sound-check").checked=state.sound;
}
function ensureAudio(){
  if(!state.sound)return;
  try { const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; audioContext ||= new AC(); if(audioContext.state==="suspended")audioContext.resume().catch(()=>{}); }catch{}
}
// Un fichier par niveau (bleu, jaune, orange, rouge) ; null garde le gong synthétique.
const gongFiles=["gong-bleu","gong-bleu","gong-orange",null];
const gongData={},gongBuffers={};
let gongSource;
for(const name of new Set(gongFiles.filter(Boolean)))
  gongData[name]=fetch("assets/sons/"+name+".mp3").then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer();}).catch(()=>null);
function stopGong(){try{gongSource?.stop();}catch{}gongSource=null;}
async function gong(level){
  if(!state.sound)return;
  ensureAudio(); if(!audioContext)return;
  stopGong();
  const name=gongFiles[level];
  if(!name)return synthGong();
  // decodeAudioData vide les données : on garde le résultat décodé.
  gongBuffers[name]||=gongData[name].then(data=>data&&audioContext.decodeAudioData(data)).catch(()=>null);
  const buffer=await gongBuffers[name];
  if(!state.sound)return;
  if(!buffer)return synthGong();
  stopGong();
  gongSource=audioContext.createBufferSource();gongSource.buffer=buffer;gongSource.connect(audioContext.destination);gongSource.start();
}
function synthGong(){
  const c=audioContext,t=c.currentTime+.015;
  // A single metallic, inharmonic strike with a long decaying resonance.
  const master=c.createGain(); master.gain.setValueAtTime(.38,t); master.connect(c.destination);
  const modes=[[105,.30,2.1],[167,.23,1.9],[224,.15,1.5],[315,.11,1.25],[482,.07,.85],[738,.045,.45],[1181,.03,.20]];
  for(const [f,a,decay] of modes){
    const o=c.createOscillator(),g=c.createGain(); o.type="sine";o.frequency.setValueAtTime(f,t);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a,t+.018);
    g.gain.exponentialRampToValueAtTime(.0001,t+decay+1);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+decay+1.1);
  }
  setTimeout(()=>master.disconnect(),3400);
}
function announceLevel(level){
  gong(level);
  const toast=$("level-toast"); toast.textContent="Niveau "+D.levels[level].name+" !";toast.hidden=false;
  document.body.classList.remove("level-changed"); void document.body.offsetWidth;document.body.classList.add("level-changed");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;document.body.classList.remove("level-changed");},1900);
}
function updateXP(delta){
  ensureAudio();
  const before=levelFor();state.xp=Math.max(0,Math.min(999999,state.xp+delta));save();renderXP();
  if(levelFor()!==before)announceLevel(levelFor());
}
function randomArtIndex(key,count=1){
  const m=D.monsters[key];
  if(!m?.arts?.length)return 0;
  const choices=m.arts.map((_,i)=>i).filter(i=>!m.variants||m.variants[i].stock>=count);
  return choices.length?choices[Math.floor(Math.random()*choices.length)]:0;
}
function xpText(m){return m.xp+" XP"+(m.treasure?" + "+m.treasure+" trésor":"")+" · "+m.actions+" action"+(m.actions>1?"s":"");}
function withArt(result){
  if(result.key)result.artIndex??=randomArtIndex(result.key,result.count);
  if(result.group&&D.activationGroups[result.group]){
    result.groupArtIndices=D.activationGroups[result.group].monsters.map(key=>randomArtIndex(key));
  }
  return result;
}
function artFor(monster,index){return monster.arts?.[index]||monster.arts?.[0]||monster.art;}
function spawn(){
  if(!spawnIds.length)return;
  const draw=engine.take(state.spawnPile,spawnIds);
  state.spawnPile=draw.remaining;
  const entry=spawnEntries.find(e=>e.id===draw.id);
  let result=engine.resolve(entry,levelFor(),D);
  if(result.type==="spawn"&&result.key==="abomination"){
    const boss=engine.take(state.abominationPile,abominationIds);
    state.abominationPile=boss.remaining;
    const figure=abominationFigures.find(f=>f.id===boss.id);
    result.key=figure.key;
    result.artIndex=figure.index % D.monsters[figure.key].arts.length;
    result.abomination=true;
  }
  state.result=withArt(result);save();renderResult(true);
}
function search(){
  if(!lootIds.length)return;
  const draw=engine.take(state.lootPile,lootIds);
  state.lootPile=draw.remaining;
  const item=D.loot[draw.id];
  state.result=item.event==="ambush"?withArt({type:"ambush",key:item.monster,count:item.count}):{type:"loot",index:draw.id,pool:"loot"};save();renderResult(true);
}
function vault(){
  if(!vaultIds.length)return;
  const draw=engine.take(state.vaultPile,vaultIds);
  state.vaultPile=draw.remaining;
  state.result={type:"loot",index:draw.id,pool:"vault"};save();renderResult(true);
}
function el(tag,cls,content){const item=document.createElement(tag);if(cls)item.className=cls;if(content!==undefined)item.textContent=content;return item;}
// Pictograms for the same four equipment characteristics on loot and starting gear.
const statIcons = {
  range:'<path d="M3 19L19 3M12 3h7v7M3 13v6h6"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/><circle cx="16.5" cy="16.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  hit:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  damage:'<path d="M12 2C9 4 6 5 3 6v5c0 3 1 5 2.4 7l4.7-3.1 1.8-4 3.4-.2 2-3.8 3.7-1C17 5 15 3.8 12 2Z" fill="currentColor" fill-opacity=".12"/><path d="m7 19.8 4.7-3 1.7-3.8 3.6-.3 2-4 2-1v3.5c0 5-4 9-9 10.8-1.8-.5-3.4-1.2-5-2.2Z" fill="currentColor" fill-opacity=".12"/>',
  door:'<path d="M4 22h16M6 22V2h12v20M6 2l9 3v17M11 12v2"/>',
  defense:'<path d="M12 2l9 4v6c0 5-4 9-9 10C7 21 3 17 3 12V6l9-4Z"/><path d="M12 5v13"/>'
};
const statNames={range:"Portée",dice:"Dés",hit:"Réussite",damage:"Dégâts",defense:"Défense"};
function statGlyph(key){
  const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");
  icon.setAttribute("viewBox","0 0 24 24");icon.setAttribute("class","stat-glyph "+key);icon.setAttribute("aria-hidden","true");icon.setAttribute("fill","none");icon.setAttribute("stroke","currentColor");icon.setAttribute("stroke-width","1.8");icon.setAttribute("stroke-linecap","round");icon.setAttribute("stroke-linejoin","round");icon.innerHTML=statIcons[key];return icon;
}
function statBlock(item){
  const box=el("div","stats");
  for(const key of (item.dice?["range","dice","hit","damage"]:item.defense?["defense"]:[])){
    const col=el("div","stat");col.setAttribute("aria-label",statNames[key]+" : "+item[key]);col.title=statNames[key];col.append(statGlyph(key),el("strong","",String(item[key])));box.append(col);
  }
  if(item.defense&&!item.dice)box.classList.add("single-stat");
  return box;
}
function doorIcon(item){
  if(!/^Ouvre les portes\./i.test(item.detail||""))return null;
  const icon=el("span","door-marker");icon.setAttribute("role","img");icon.setAttribute("aria-label","Ouvre les portes");icon.title="Ouvre les portes";icon.append(statGlyph("door"));return icon;
}
function itemDetail(item){
  return (item.detail||"").replace(/^(?:Ouvre les portes|Ne permet pas d’ouvrir les portes)\.\s*/i,"");
}
function lootIllustration(item,cls="loot-art"){
  if(!item.art)return el("span","loot-emblem",item.icon||"✦");
  const img=el("img",cls);img.src=item.art;img.alt=item.name;return img;
}
function renderResult(animate=false){
  const root=$("result"),r=state.result;
  root.classList.remove("new-result");
  if(r?.type==="activation"&&r.group&&D.activationGroups[r.group]){
    const group=D.activationGroups[r.group],wrap=el("div","spawn-result"),visual=el("div","activation-gallery");
    for(let i=0;i<group.monsters.length;i++){
      const m=D.monsters[group.monsters[i]],fig=el("div","activation-figure"),art=el("img","");art.src=artFor(m,r.groupArtIndices?.[i]);art.alt=m.name;fig.append(art,el("span","",m.plural));visual.append(fig);
    }
    const caption=el("div","result-caption"),name=el("div");
    name.append(el("p","result-type","Activation supplémentaire"),el("h2","result-name",group.name));
    caption.append(name,el("div","count","Tous"));wrap.append(visual,caption,el("div","urgent-effect",group.detail));root.replaceChildren(wrap);
  }else if((r?.type==="spawn"||r?.type==="activation"||r?.type==="ambush")&&D.monsters[r.key]){
    const m=D.monsters[r.key], wrap=el("div","spawn-result"),visual=el("div","spawn-image");
    const variant=r.type==="activation"?m:m.variants?.[r.artIndex]||m, displayName=variant.name;
    const art=el("img","monster-art"); art.src=artFor(m,r.artIndex);art.alt=displayName;visual.append(art);
    const monsterStats=el("div","monster-stats");
    for(const [label,amount,symbol,cls] of [["PV",m.pv,"♥","hearts"],["Défense",m.defense,"🛡️","shields"]]){
      const group=el("div","monster-stat");
      group.setAttribute("role","img");group.setAttribute("aria-label",amount+" "+label);
      const icons=el("div","monster-stat-icons "+cls);
      icons.setAttribute("aria-hidden","true");
      for(let i=0;i<amount;i++)icons.append(el("span","",symbol));
      group.append(icons);monsterStats.append(group);
    }
    visual.append(monsterStats);
    const caption=el("div","result-caption"),name=el("div");
    const activation=r.type==="activation", ambush=r.type==="ambush";
    name.append(el("p","result-type",activation?"Activation supplémentaire":ambush?"Embuscade":r.abomination?"Abomination":"Apparition"),el("h2","result-name",activation?m.plural:r.count===1?displayName:variant.plural),el("p","monster-rewards",xpText(m)+(r.count>1?" par monstre":"")));
    caption.append(name,el("div","count",activation?"Tous":"×"+r.count));wrap.append(visual,caption);
    if (activation || ambush) {
      const message = activation
        ? "Tous les " + m.plural.toLowerCase() + " déjà présents s’activent immédiatement."
        : "Placez le monstre dans la zone fouillée.";
      wrap.append(el("div", "urgent-effect", message));
    }
    root.replaceChildren(wrap);
  }else if(r?.type==="double"){
    const box=el("div","empty");const symbol=el("div","empty-symbol","×2");symbol.setAttribute("aria-hidden","true");box.append(symbol,el("h2","","Double apparition"),el("p","","Aucun monstre dans cette zone. Appuyez deux fois sur « Apparition » pour la zone suivante."));root.replaceChildren(box);
  }else if(r?.type==="empty"){
    const empty=el("div","empty");const symbol=el("div","empty-symbol","✓");symbol.setAttribute("aria-hidden","true");empty.append(symbol,el("h2","","Aucun monstre"),el("p","","Rien ne se passe dans cette zone."));root.replaceChildren(empty);
  }else if(r?.type==="loot"&&(r.pool==="vault"?D.vault:D.loot)[r.index]){
    const loot=(r.pool==="vault"?D.vault:D.loot)[r.index],wrap=el("div","loot-result");
    const heading=el("div");heading.append(el("p","result-type",loot.type),el("h2","result-name",loot.name));
    const lead=el("div","loot-lead");
    const door=doorIcon(loot);if(door)heading.append(door);
    lead.append(lootIllustration(loot),heading);wrap.append(lead);
    if(loot.dice||loot.defense)wrap.append(statBlock(loot));
    if(itemDetail(loot))wrap.append(el("p","loot-desc",itemDetail(loot)));
    root.replaceChildren(wrap);
  }else{
    const empty=el("div","empty");const symbol=el("div","empty-symbol","✦");symbol.setAttribute("aria-hidden","true");empty.append(symbol,el("h2","","À l’aventure !"),el("p","","Choisissez une fouille ou une apparition."));root.replaceChildren(empty);
  }
  if(animate){void root.offsetWidth;root.classList.add("new-result");}
}
function renderSettings(){
  const wrap=$("players");wrap.replaceChildren();
  for(let n=1;n<=6;n++){
    const b=el("button","player-choice",String(n));b.type="button";b.setAttribute("aria-pressed",n===state.players);b.setAttribute("aria-label",n+" joueur"+(n>1?"s":""));
    b.addEventListener("click",()=>{const before=levelFor();state.players=n;save();renderXP();renderSettings();if(levelFor()!==before)announceLevel(levelFor());});wrap.append(b);
  }
  $("thresholds").textContent="Jaune : "+7*state.players+" XP · Orange : "+19*state.players+" XP · Rouge : "+43*state.players+" XP";
  const startList=$("start-list");
  startList.replaceChildren(...D.starting.map(item=>{
    const row=el("div","starting-item");
    const heading=el("div","starting-lead");heading.append(lootIllustration(item,"starting-art"),el("strong","",item.name));const door=doorIcon(item);if(door)heading.append(door);row.append(heading,statBlock(item));
    if(itemDetail(item))row.append(el("small","",itemDetail(item)));return row;
  }));
  const stockList=$("stock-list");
  stockList.replaceChildren(...D.monsterOrder.map(key=>{
    const m=D.monsters[key],row=el("div","stock-item");
    const gallery=el("div","variants");
    m.arts.forEach((path,i)=>{
      const link=el("a",""), image=el("img","");
      link.href=image.src=path;
      link.target="_blank";
      link.rel="noopener";
      image.alt=m.variants?.[i].name||m.name;
      image.loading="lazy";
      link.append(image);gallery.append(link);
    });
    const label=el("span","",m.plural);
    label.append(el("small","monster-rewards",xpText(m)));
    if(m.variants)label.append(el("small","monster-rewards",m.variants.map(v=>v.stock+" "+(v.stock>1?v.plural:v.name).toLowerCase()).join(", ")));
    row.append(label,el("strong","",String(m.stock)),gallery);
    return row;
  }));
  renderSound();
}
$("plus").addEventListener("click",()=>updateXP(1));
$("minus").addEventListener("click",()=>updateXP(-1));
$("spawn").addEventListener("click",()=>{ensureAudio();spawn();});
$("search").addEventListener("click",()=>{ensureAudio();search();});
$("vault").addEventListener("click",()=>{ensureAudio();vault();});
$("sound").addEventListener("click",()=>{state.sound=!state.sound;if(!state.sound)stopGong();ensureAudio();save();renderSound();});
$("sound-check").addEventListener("change",()=>{state.sound=$("sound-check").checked;if(!state.sound)stopGong();ensureAudio();save();renderSound();});
$("settings-open").addEventListener("click",()=>{ensureAudio();renderSettings();$("settings").showModal();});
$("reset").addEventListener("click",()=>{
  if(!confirm("Commencer une nouvelle partie ? L’XP et le dernier tirage seront effacés."))return;
  state.xp=0;state.result=null;state.spawnPile=[];state.lootPile=[];state.vaultPile=[];state.abominationPile=[];save();renderXP();renderResult();$("settings").close();announceLevel(0);
});
renderXP();renderSound();
async function initializeDraws(){
  try{
    const responses=await Promise.all([fetch("apparitions.json"),fetch("equipements.json")]);
    if(responses.some(r=>!r.ok))throw Error("Configuration indisponible");
    const [spawnConfig,lootConfig]=await Promise.all(responses.map(r=>r.json()));
    spawnEntries=spawnConfig.cards;
    spawnIds=spawnEntries.map(e=>e.id);
    D.loot=lootConfig.items.flatMap(item=>Array.from({length:item.copies||1},()=>item));
    D.vault=lootConfig.vault||[];D.starting=lootConfig.starting||[];
    lootIds=D.loot.map((_,i)=>i);vaultIds=D.vault.map((_,i)=>i);
    if(state.spawnVersion!==spawnConfig.version){state.spawnPile=[];state.abominationPile=[];state.spawnVersion=spawnConfig.version;
      if(state.result?.key==="chevalier_squelette"){state.result.key="chevalier";state.result.artIndex=1;}}
    if(state.lootVersion!==lootConfig.version){
      state.lootPile=[];state.vaultPile=[];state.lootVersion=lootConfig.version;
      if(state.result?.type==="loot")state.result=null;
    }
    if(!engine.isValidPile(state.spawnPile,spawnIds))state.spawnPile=[];
    if(!engine.isValidPile(state.abominationPile,abominationIds))state.abominationPile=[];
    if(!engine.isValidPile(state.lootPile,lootIds))state.lootPile=[];
    if(!engine.isValidPile(state.vaultPile,vaultIds))state.vaultPile=[];
    save();renderResult();
    $("spawn").disabled=false;$("search").disabled=false;$("vault").disabled=!vaultIds.length;
  }catch(e){
    console.error(e);
    const empty=el("div","empty");empty.append(el("h2","","Tirages indisponibles"),el("p","","Rechargez la page pour réessayer."));$("result").replaceChildren(empty);
  }
}
initializeDraws();
