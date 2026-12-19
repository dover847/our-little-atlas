"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import dynamic from "next/dynamic";
import {motion,useReducedMotion} from "motion/react";
import {PresencePulse} from "@/components/presence-pulse";
import catalog from "@/data/cartography.json";

const Orbit=dynamic(()=>import("./memory-orbit"),{ssr:false,loading:()=> <p className="uni-notice">Preparing the 3D field…</p>});
const people=["Danny","Mia"] as const;
type Person=typeof people[number];
type Weather={color?:string;emoji?:string;label?:string;note?:string;at?:string;expiresAt?:string|null};
type Response={choice?:string;reflection?:string};
type Entry={id:string;who?:string;at?:string;title?:string;text?:string;type?:string;sealed?:boolean;message?:string;openAt?:string;photo?:string};
type State={weather?:Partial<Record<Person,Weather>>;cartography?:{answers?:Record<string,Partial<Record<Person,Response>>>};journal?:Entry[];capsules?:Entry[]};
type Writing={id:string;title:string;body:string;at:string};
type Memory={id:string;title:string;body:string;at:string;kind:string;who?:string;photo?:string;href:string};
const groups=catalog.groups;
const stars=Array.from({length:72},(_,i)=>({x:(i*137.51+17)%100,y:(i*73.37+11)%100,r:i%11===0?2:1,opacity:.18+(i%5)*.13}));
const safeColor=(s:unknown,fallback:string)=>typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s)?s:fallback;
const formatDate=(s:string)=>{const n=Date.parse(s);return Number.isFinite(n)?new Date(n).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"Undated"};
function position(i:number,n:number,r:number){const a=-Math.PI/2+i*2*Math.PI/n;return {x:180+Math.cos(a)*r,y:180+Math.sin(a)*r}}
function StarField(){return <div className="uni-stars" aria-hidden="true">{stars.map((s,i)=><i key={i} style={{left:s.x+"%",top:s.y+"%",width:s.r,height:s.r,opacity:s.opacity}}/>)}</div>}
export function Universe({spaceId,writing,writingUnavailable}:{spaceId:string;writing:Writing[];writingUnavailable:boolean}){
 const [tab,setTab]=useState<"map"|"weather"|"memory">("map");
 const [data,setData]=useState<State|null>(null),[error,setError]=useState(""),[clock,setClock]=useState(0);
 const [paused,setPaused]=useState(false),[zh,setZh]=useState(false);
 const [groupId,setGroupId]=useState("dimensions"),[conceptPage,setConceptPage]=useState(0),[conceptId,setConceptId]=useState("d1");
 const [memoryPage,setMemoryPage]=useState(0),[memoryId,setMemoryId]=useState(""),[three,setThree]=useState(false);
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 const t=(en:string,cn:string)=>zh?cn:en;
 useEffect(()=>{
  let live=true,busy=false;const controller=new AbortController();
  async function load(){
   if(busy||document.hidden)return;busy=true;
   try{const r=await fetch("/api/legacy/state",{cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!r.ok)throw Error(r.status===401?"Please sign in again.":"The shared sky is temporarily unavailable.");const value=await r.json() as State;if(live){setData(value);setError("");setClock(Date.now())}}
   catch(e){if(live&&!controller.signal.aborted){setError(e instanceof Error?e.message:"Unable to connect.");setData(null);}}
   finally{busy=false;}
  }
  void load();const interval=window.setInterval(()=>{setClock(Date.now());void load()},15000);
  window.addEventListener("focus",load);document.addEventListener("visibilitychange",load);
  return()=>{live=false;controller.abort();clearInterval(interval);window.removeEventListener("focus",load);document.removeEventListener("visibilitychange",load)};
 },[]);
 const weather=(person:Person)=>{const w=data?.weather?.[person];return w&&(!w.expiresAt||Date.parse(w.expiresAt)>clock)?w:undefined};
 const left=weather("Danny"),right=weather("Mia");
 const colors=[safeColor(left?.color,"#385875"),safeColor(right?.color,"#536456")];
 const group=groups.find(g=>g.id===groupId)||groups[0];
 const conceptPages=Math.max(1,Math.ceil(group.items.length/15)),visibleConcepts=group.items.slice(conceptPage*15,conceptPage*15+15);
 const concept=visibleConcepts.find(i=>i.id===conceptId)||visibleConcepts[0];
 const answers=data?.cartography?.answers||{};
 const memories=useMemo<Memory[]>(()=>{
  const fromJournal=(data?.journal||[]).filter(e=>e.type==="Memory").map(e=>({id:"j-"+e.id,title:e.title||"A little memory",body:e.text||"",at:e.at||"",who:e.who,kind:"Memory",href:"/atlas?tab=memories"}));
  const fromCapsules=(data?.capsules||[]).filter(e=>!e.sealed&&typeof e.openAt==="string"&&Date.parse(e.openAt)<=clock).map(e=>({id:"c-"+e.id,title:e.title||"An opened capsule",body:e.message||"",at:e.openAt||e.at||"",who:e.who,kind:"Opened capsule",photo:typeof e.photo==="string"&&/^https:\/\//.test(e.photo)?e.photo:undefined,href:"/atlas?tab=memories"}));
  return [...fromJournal,...fromCapsules,...writing.map(e=>({id:"w-"+e.id,title:e.title,body:e.body,at:e.at,kind:"Shared writing",href:"/atlas/writing"}))].sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
 },[data,writing,clock]);
 const pages=Math.max(1,Math.ceil(memories.length/12)),page=Math.min(memoryPage,pages-1),visibleMemories=memories.slice(page*12,page*12+12),memory=visibleMemories.find(m=>m.id===memoryId)||visibleMemories[0];
 const words=zh?["联结","自由","善意","探索","共同成长"]:["connection","freedom","goodwill","discovery","becoming"];
 const changeTab=(value:typeof tab)=>{setTab(value);setThree(false)};
 return <main className="atlas-universe" lang={zh?"zh-Hans":"en"} style={{"--uni-sky-a":colors[0],"--uni-sky-b":colors[1]} as React.CSSProperties}>
  <PresencePulse spaceId={spaceId} quiet/>
  <div className="uni-atmosphere" aria-hidden="true"><StarField/><motion.div className="uni-nebula uni-nebula-a" animate={moving?{x:[0,20,-12,0],y:[0,-14,18,0],scale:[1,1.09,1]}:{x:0,y:0,scale:1}} transition={moving?{duration:24,repeat:Infinity,ease:"easeInOut"}:{duration:0}}/><motion.div className="uni-nebula uni-nebula-b" animate={moving?{x:[0,-22,8,0],y:[0,17,-12,0],scale:[1,1.1,1]}:{x:0,y:0,scale:1}} transition={moving?{duration:29,repeat:Infinity,ease:"easeInOut"}:{duration:0}}/></div>
  <header className="uni-header"><Link href="/home">{t("ATLAS","地图")} <span>↗</span></Link><span>{t("LIVING UNIVERSE","联结宇宙")}</span><button type="button" onClick={()=>setZh(v=>!v)}>{zh?"EN":"中文"}</button></header>
  <LivingAtlasNav zh={zh}/>
  <section className="uni-hero"><div className="uni-floating" aria-hidden="true">{words.map((word,i)=><motion.span key={word} style={{left:[4,48,12,61,29][i]+"%",top:[8,32,62,70,85][i]+"%"}} animate={moving?{y:[0,-13,7,0],x:[0,8,-6,0],rotate:[-4,3,-2,-4]}:{y:0,x:0,rotate:0}} transition={moving?{duration:10+i*3,repeat:Infinity,ease:"easeInOut",delay:i*.4}:{duration:0}}>{word}</motion.span>)}</div><p className="uni-kicker">{t("A WORLD IN MOTION · 01","流动的世界 · 01")}</p><h1>{t("Two worlds.","两个世界。")}<br/><em>{t("One living atlas.","一张生长的地图。")}</em></h1><p>{t("Explore what you share, at your own pace.","以自己的节奏探索你们的联结。")}</p><button type="button" className="uni-motion" aria-pressed={paused||!!reduced} disabled={!!reduced} onClick={()=>setPaused(v=>!v)}>{reduced?t("Reduced motion enabled","已启用减少动态"):paused?t("Resume motion","继续动画"):t("Pause motion","暂停动画")}</button></section>
  <nav className="uni-nav" aria-label={t("Universe areas","宇宙区域")}>{([["map","01","Connection","联结"],["weather","02","Two skies","双重天空"],["memory","03","Memories","记忆"]] as const).map(([id,num,en,cn])=><button key={id} type="button" aria-pressed={tab===id} onClick={()=>changeTab(id)}><small>{num}</small>{t(en,cn)}</button>)}</nav>
  {error&&<p className="uni-notice" role="alert">{error} {t("Retrying while this page is open.","页面打开时会重试。")}</p>}
  {!data&&!error&&<p className="uni-notice" role="status">{t("Loading your shared universe…","正在加载共同宇宙……")}</p>}
  <section className="uni-section" key={tab}>
   {tab==="map"&&<><p className="uni-kicker">{t("01 / CONSTELLATIONS OF CONNECTION","01 / 联结星图")}</p><h2>{t("Living connection map","动态联结地图")}</h2><p className="uni-muted">{t("Equal concepts. Two independent responses. A line indicates a recorded response, never its strength.","平等的概念，两种独立的回答。线条只表示已有记录，不代表强度。")}</p>
    <label className="uni-select">{t("Explore a territory","探索领域")}<select value={group.id} onChange={e=>{const g=groups.find(g=>g.id===e.target.value);if(g){setGroupId(g.id);setConceptPage(0);setConceptId(g.items[0].id)}}}>{groups.map(g=><option value={g.id} key={g.id}>{t(g.en,g.zh)}</option>)}</select></label>
    <div className="uni-map"><svg viewBox="0 0 360 360" role="img" aria-label={t("Constellation with selectable numbered concepts and two independent response markers","可选择概念与双视角标记的星图")}><defs><radialGradient id="uni-map-glow"><stop stopColor="#9bcbd0" stopOpacity=".16"/><stop offset="1" stopColor="#9bcbd0" stopOpacity="0"/></radialGradient></defs><circle cx="180" cy="180" r="172" fill="url(#uni-map-glow)"/>{[52,94,133,157].map(r=><circle key={r} cx="180" cy="180" r={r} fill="none" stroke="#99bcc7" strokeDasharray={r===157?"2 5":undefined} opacity=".22"/>)}
    {visibleConcepts.map((c,i)=>{const a=position(i,visibleConcepts.length,157),p=position(i,visibleConcepts.length,94),q=position(i,visibleConcepts.length,133),record=answers[c.id];return <g key={c.id}><line x1="180" y1="180" x2={a.x} y2={a.y} stroke="#a5bdc5" opacity={concept.id===c.id?.58:.14}/><circle cx={p.x} cy={p.y} r="6" fill={record?.Danny?"#e9bd88":"#182734"} stroke="#e9bd88"/><circle cx={q.x} cy={q.y} r="6" fill={record?.Mia?"#8ac9d2":"#182734"} stroke="#8ac9d2"/>{record?.Danny&&<line x1={p.x} y1={p.y} x2={a.x} y2={a.y} stroke="#e9bd88" opacity=".5"/>}{record?.Mia&&<line x1={q.x} y1={q.y} x2={a.x} y2={a.y} stroke="#8ac9d2" opacity=".5"/>}<g role="button" tabIndex={0} aria-label={t(c.en,c.zh)} onClick={()=>setConceptId(c.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setConceptId(c.id)}}}><circle cx={a.x} cy={a.y} r="16" fill={concept.id===c.id?"#e5c79a":"#172d39"} stroke="#d9c39d" strokeWidth={concept.id===c.id?2:1}/><text x={a.x} y={a.y+4} textAnchor="middle" fontSize="11" fill={concept.id===c.id?"#142430":"#e8e8dc"}>{conceptPage*15+i+1}</text></g></g>})}
    <circle cx="166" cy="177" r="13" fill="#e9bd88"/><circle cx="194" cy="183" r="13" fill="#8ac9d2"/><text x="180" y="216" textAnchor="middle" fill="#d5e2df" fontSize="9" letterSpacing="2">DANNY · MIA</text></svg></div>
    <div className="uni-legend"><span><i style={{background:"#e9bd88"}}/> Danny</span><span><i style={{background:"#8ac9d2"}}/> Mia</span><span>{t("Hollow = unrecorded","空心 = 未记录")}</span></div>
    <div className="uni-concept-index">{visibleConcepts.map((c,i)=><button key={c.id} type="button" aria-pressed={concept.id===c.id} onClick={()=>setConceptId(c.id)}><small>{conceptPage*15+i+1}</small>{t(c.en,c.zh)}</button>)}</div>
    {conceptPages>1&&<div className="uni-pager"><button disabled={conceptPage===0} onClick={()=>setConceptPage(p=>p-1)}>←</button><span>{conceptPage+1} / {conceptPages}</span><button disabled={conceptPage===conceptPages-1} onClick={()=>setConceptPage(p=>p+1)}>→</button></div>}
    <div className="uni-reading"><h3>{t(concept.en,concept.zh)}</h3><div className="uni-perspectives">{people.map((person,i)=>{const response=answers[concept.id]?.[person],choice=catalog.choices.find(c=>c[0]===response?.choice);return <article key={person}><strong style={{color:i?"#a4d9e0":"#f0c999"}}>{person}</strong><p>{!data?t("Awaiting data","等待数据"):choice?t(choice[1],choice[2]):response?t("Reflection recorded","已记录感想"):t("Not recorded","尚未记录")}</p>{response?.reflection&&<p className="uni-text">{response.reflection}</p>}</article>})}</div><Link className="uni-link" href="/atlas/cartography">{t("Neural Garden · Cartography","心灵花园 · 联结地图")} ↗</Link><Link className="uni-link" href={"/atlas/cartography?item="+encodeURIComponent(concept.id)}>{t("Read or add a perspective","阅读或记录自己的视角")} ↗</Link></div>
   </>}
   {tab==="weather"&&<><p className="uni-kicker">{t("02 / TWO INDEPENDENT ATMOSPHERES","02 / 两种独立氛围")}</p><h2>{t("Two skies, one horizon","双重天空，共同地平线")}</h2><p className="uni-muted">{t("The light follows the colors you choose to share. No emotion is inferred.","光影跟随你们主动分享的颜色，不推断情绪。")}</p>
    <div className="uni-skies">{people.map((person,i)=>{const w=i?right:left;return <article key={person} style={{"--sky":colors[i]} as React.CSSProperties}><motion.div className="uni-sky-orb" aria-hidden="true" animate={moving?{scale:[1,1.09,1],opacity:[.8,1,.8]}:{scale:1,opacity:1}} transition={moving?{duration:9+i*2,repeat:Infinity,ease:"easeInOut"}:{duration:0}}/><div className="uni-sky-content"><p className="uni-kicker">{person}</p><span className="uni-weather-emoji">{w?.emoji||"○"}</span><h3>{w?.label||(!data?t("Awaiting data","等待数据"):t("Not currently shared","暂未分享"))}</h3>{w?.note&&<p className="uni-text">{w.note}</p>}{w?.at&&<small>{formatDate(w.at)}</small>}</div></article>})}</div>
    <Link className="uni-link" href="/aurora-lab">{t("Experiment 03 · Living Aurora","实验 03 · 流动极光")} ↗</Link><Link className="uni-link" href="/atlas?tab=weather">{t("Share or change your weather","分享或更改自己的情绪天气")} ↗</Link><p className="uni-muted">{t("Refreshes every 15 seconds while visible. Temporary moods fade when they expire.","页面可见时每15秒更新，临时天气到期后消失。")}</p>
   </>}
   {tab==="memory"&&<><p className="uni-kicker">{t("03 / AN ARCHIVE OF LIGHT","03 / 光之档案")}</p><h2>{t("Memory universe","记忆宇宙")}</h2><p className="uni-muted">{t("Every star is a shared page, memory or opened time capsule. Sealed capsules and private writing stay out of this sky.","每颗星代表共享文字、记忆或已打开的时间胶囊。未开启胶囊及私密文字不会出现。")}</p>
    {writingUnavailable&&<p className="uni-notice">{t("Shared writing could not load.","共享文字暂时无法加载。")}</p>}
    {visibleMemories.length?<><div className="uni-view"><button aria-pressed={!three} onClick={()=>setThree(false)}>{t("Star atlas","星图")}</button><button aria-pressed={three} onClick={()=>setThree(true)}>3D {t("orbit","轨道")}</button></div>
    {three?<Orbit ids={visibleMemories.map(m=>m.id)} selected={memory.id} onSelect={setMemoryId}/>:<div className="uni-memory-field"><StarField/><svg viewBox="0 0 360 300" aria-hidden="true"><ellipse cx="180" cy="150" rx="141" ry="80" transform="rotate(-22 180 150)" fill="none" stroke="#8cabb9" strokeDasharray="2 7" opacity=".38"/><ellipse cx="180" cy="150" rx="106" ry="115" transform="rotate(32 180 150)" fill="none" stroke="#8cabb9" opacity=".2"/></svg>{visibleMemories.map((m,i)=>{const a=i*2.39996,r=38+Math.sqrt(i+1)*27;return <button key={m.id} className="uni-memory-star" style={{left:(180+Math.cos(a)*r)/3.6+"%",top:(150+Math.sin(a)*r*.8)/3+"%"}} aria-label={m.title} aria-pressed={m.id===memory.id} onClick={()=>setMemoryId(m.id)}><span>✦</span><small>{i+1}</small></button>})}</div>}
    <div className="uni-memory-index">{visibleMemories.map((m,i)=><button key={m.id} aria-pressed={memory.id===m.id} onClick={()=>setMemoryId(m.id)}><small>{i+1}</small><span>{m.title}</span></button>)}</div>
    <div className="uni-pager"><button disabled={page===0} onClick={()=>setMemoryPage(page-1)}>←</button><span>{page+1} / {pages} · {memories.length} {t("moments","瞬间")}</span><button disabled={page===pages-1} onClick={()=>setMemoryPage(page+1)}>→</button></div>
    <article className="uni-reading"><p className="uni-kicker">{memory.kind} · {formatDate(memory.at)}{memory.who?" · "+memory.who:""}</p><h3>{memory.title}</h3>{memory.photo&&<img className="uni-memory-photo" src={memory.photo} alt={t("Opened memory photograph","已开启的记忆照片")} loading="lazy" referrerPolicy="no-referrer"/>}<p className="uni-text">{memory.body||t("A moment worth keeping.","值得珍藏的瞬间。")}</p><Link className="uni-link" href={memory.href}>{t("Open the original collection","打开原始记录")} ↗</Link></article></>:<p className="uni-notice">{t("No visible memories here yet. Start with a shared page or an open memory.","尚无可见记忆，从共享文字或记忆开始。")}</p>}
    <Link className="uni-link" href="/memory-lab">{t("Experiment 02 · The gravity of memories","实验 02 · 记忆的引力")} ↗</Link><Link className="uni-link" href="/atlas?tab=memories">{t("Visit the original memory gallery","访问原版记忆相册")} ↗</Link>
   </>}
  </section>
  <footer className="uni-footer"><Link href="/home">{t("Original Atlas","原版地图")}</Link><Link href="/edition">{t("Correspondence","书信")}</Link><Link href="/appearance">{t("Appearance","外观")}</Link></footer>
 </main>;
}
