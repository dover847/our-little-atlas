"use client";
import Link from "next/link";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import {useEffect,useMemo,useRef,useState} from "react";
import {motion,AnimatePresence,useReducedMotion} from "motion/react";
import catalog from "@/data/cartography.json";

type Item={id:string;en:string;zh:string;prompt?:string};
type Group={id:string;en:string;zh:string;kind:string;items:Item[]};
type Person="Danny"|"Mia";
type Answer={choice?:string;reflection?:string;at?:string};
type Answers=Record<string,Partial<Record<Person,Answer>>>;
const people=["Danny","Mia"] as const;
const groups:Group[]=catalog.groups;
const gold="#e5c28a",green="#8bd3ba";
const pageSize=6;
type Petal={id:string;x:number;y:number;vx:number;vy:number;angle:number;life:number;color:string};
function flowerPath(r:number){return Array.from({length:6},(_,i)=>{const a=i*Math.PI/3,x=Math.cos(a)*r,y=Math.sin(a)*r;return "M0 0 Q"+(x-y*.54)+" "+(y+x*.54)+" "+x+" "+y+" Q"+(x+y*.54)+" "+(y-x*.54)+" 0 0"}).join(" ")}
const position=(i:number,n:number)=>({x:i%2===0?83:277,y:84+Math.floor(i/2)*127+(i%2===0?0:29)});
function branch(x:number,y:number,person:Person){const root=person==="Danny"?153:207,base=497,side=x<180?-1:1;return "M"+root+" "+base+" C"+(root+side*26)+" "+(base-94)+" "+(180+side*23)+" "+(y+75)+" "+(180+side*12)+" "+(y+39)+" S"+(x-side*26)+" "+(y+8)+" "+x+" "+y;}
function Garden({items,answers,selected,onSelect,moving,zh,loaded}:{items:Item[];answers:Answers;selected:string;onSelect:(id:string)=>void;moving:boolean;zh:boolean;loaded:boolean}){
 const svg=useRef<SVGSVGElement>(null);
 const [pulse,setPulse]=useState(0),[origin,setOrigin]=useState({x:180,y:250});
 const [petals,setPetals]=useState<Petal[]>([]);
 const serial=useRef(0);
 useEffect(()=>{if(!moving){setPetals([]);return}const timer=window.setInterval(()=>setPetals(old=>old.filter(p=>p.life>0).map(p=>({...p,x:p.x+p.vx,y:p.y+p.vy,angle:p.angle+4,life:p.life-.045}))),45);return()=>clearInterval(timer)},[moving]);
 function bloom(x:number,y:number,id?:string){if(id)onSelect(id);if(!moving)return;setPulse(p=>p+1);setOrigin({x,y});setPetals(old=>[...old.slice(-20),...Array.from({length:17},(_,i)=>{const a=i*2.399963;return {id:String(++serial.current),x,y,vx:Math.cos(a)*(1.1+i%3*.65),vy:Math.sin(a)*1.7-.65,angle:i*29,life:1,color:i%3===0?gold:green}})]);}
 function touch(e:React.PointerEvent<SVGSVGElement>){if(!svg.current||!moving)return;const matrix=svg.current.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());bloom(p.x,p.y)}
 return <svg ref={svg} className="ng-garden" viewBox="0 0 360 530" aria-label={zh?"交互式联结花园":"Interactive connection garden"} onPointerDown={touch}>
  <defs>
   <radialGradient id="ng-earth"><stop stopColor="#324b37" stopOpacity=".8"/><stop offset="1" stopColor="#0f201a" stopOpacity="0"/></radialGradient>
   <radialGradient id="ng-flower"><stop stopColor="#bcd5a5" stopOpacity=".23"/><stop offset="1" stopColor="#bcd5a5" stopOpacity="0"/></radialGradient>
  </defs>
  <ellipse cx="180" cy="300" rx="180" ry="270" fill="url(#ng-earth)"/>
  {Array.from({length:44},(_,i)=><circle key={i} cx={(i*137.51+13)%360} cy={(i*71.3+20)%510} r={i%8===0?1.1:.55} fill="#c8dbb8" opacity={.12+i%4*.07}/>)}
  <path d="M22 500 Q84 480 153 497 T338 500 M45 514 Q120 493 180 506 T315 514" stroke="#86ac7a" fill="none" strokeOpacity=".27"/>
  {items.map((item,i)=>{const {x,y}=position(i,items.length);return <g key={item.id}>
   {people.map((person,j)=>{const answered=!!answers[item.id]?.[person],d=branch(x+(j?5:-5),y,person),color=j?green:gold;return <g key={person}>
    <motion.path d={d} fill="none" stroke={color} strokeWidth={selected===item.id?1.8:1.25} opacity={selected===item.id?.85:answered?.65:.23} strokeDasharray={answered?undefined:"3 5"} initial={moving?{pathLength:0}:false} animate={{pathLength:1}} transition={{duration:moving?.9:0,delay:moving?i*.08:0}}/>
    {moving&&selected===item.id&&<motion.path key={pulse+"-"+person} d={d} stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeDasharray="8 210" initial={{strokeDashoffset:218,opacity:0}} animate={{strokeDashoffset:0,opacity:[0,.9,0]}} transition={{duration:1.7,delay:j*.15}}/>}
    </g>})}
   <path d={"M"+(x+(x<180?15:-15))+" "+(y+20)+" q"+(x<180?15:-15)+" -12 "+(x<180?22:-22)+" -4 q"+(x<180?-8:8)+" 16 "+(x<180?-22:22)+" 4"} fill="#719e6b" opacity=".35"/>
  </g>})}
  {moving&&pulse>0&&<motion.circle key={pulse} cx={origin.x} cy={origin.y} fill="none" stroke="#c4dcaa" strokeWidth="1" initial={{r:8,opacity:.7}} animate={{r:160,opacity:0}} transition={{duration:1.3,ease:"easeOut"}}/>}
  {items.map((item,i)=>{const {x,y}=position(i,items.length),isSelected=selected===item.id;return <g key={item.id} role="button" tabIndex={0} aria-label={(zh?item.zh:item.en)+(isSelected?" · selected":"")} aria-pressed={isSelected} className="ng-flower-button" onPointerDown={e=>e.stopPropagation()} onClick={()=>bloom(x,y,item.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();bloom(x,y,item.id)}}}>
   <circle cx={x} cy={y} r="32" fill="url(#ng-flower)" opacity={isSelected?1:.35}/>
   <circle cx={x} cy={y} r="23" fill="#1b3227" stroke={isSelected?"#c7dcb0":"#769374"} strokeOpacity={isSelected?.9:.65} strokeWidth={isSelected?1.5:.7}/>
   <motion.g transform={"translate("+x+" "+y+")"} initial={moving?{opacity:0}:false} animate={{opacity:1}} transition={{duration:moving?.55:0,delay:moving?i*.1:0}}><path d={flowerPath(16)} fill="none" stroke={isSelected?"#d8e7b4":"#99b28b"} strokeWidth="1.2"/><circle r="3.6" fill={isSelected?"#f1d8a3":"#9bb287"}/></motion.g>
   <circle cx={x-9} cy={y+25} r="4.5" fill={answers[item.id]?.Danny?gold:"#1b3227"} stroke={gold} strokeWidth="1.1"/>
   <circle cx={x+9} cy={y+25} r="4.5" fill={answers[item.id]?.Mia?green:"#1b3227"} stroke={green} strokeWidth="1.1"/>
   <text x={x} y={y-30} textAnchor="middle" fill="#cbdcc1" fontSize="10">{i+1}</text>
   <foreignObject x={x-72} y={y+34} width="144" height="44"><div className={"ng-leaf-label"+(isSelected?" active":"")}>{zh?item.zh:item.en}</div></foreignObject>
  </g>})}
  <g><circle cx="153" cy="497" r="8" fill={gold}/><circle cx="207" cy="497" r="8" fill={green}/><text x="153" y="519" fontSize="10" textAnchor="middle" fill={gold}>Danny</text><text x="207" y="519" fontSize="10" textAnchor="middle" fill={green}>Mia</text></g>
  {petals.map(p=><ellipse key={p.id} cx={p.x} cy={p.y} rx="2" ry=".9" transform={"rotate("+p.angle+" "+p.x+" "+p.y+")"} fill={p.color} opacity={Math.max(0,p.life)*.85} pointerEvents="none"/>)}
 </svg>;
}
export default function NeuralGarden({official=false}:{official?:boolean}={}){
 const [archive,setArchive]=useState<{cartography?:{answers?:Answers}}|null>(null),[error,setError]=useState("");
 const [groupId,setGroupId]=useState("dimensions"),[page,setPage]=useState(0),[selected,setSelected]=useState("d1"),[zh,setZh]=useState(false),[paused,setPaused]=useState(false),[query,setQuery]=useState("");
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 const t=(en:string,cn:string)=>zh?cn:en;
 useEffect(()=>{let live=true,busy=false;const controller=new AbortController();async function load(){if(busy||document.hidden)return;busy=true;try{const res=await fetch("/api/legacy/state",{cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!res.ok)throw Error("Unable to load the connection garden.");const data=await res.json();if(live){setArchive(data);setError("")}}catch(e){if(live&&!controller.signal.aborted){setArchive(null);setError(e instanceof Error?e.message:"Connection unavailable.")}}finally{busy=false}}void load();const interval=window.setInterval(load,15000);window.addEventListener("focus",load);document.addEventListener("visibilitychange",load);return()=>{live=false;controller.abort();clearInterval(interval);window.removeEventListener("focus",load);document.removeEventListener("visibilitychange",load)}},[]);
 const answers=archive?.cartography?.answers||{};
 const group=groups.find(g=>g.id===groupId)||groups[0],pages=Math.max(1,Math.ceil(group.items.length/pageSize)),current=Math.min(page,pages-1);
 const visible=useMemo(()=>group.items.slice(current*pageSize,current*pageSize+pageSize),[group,current]);
 const item=visible.find(i=>i.id===selected)||visible[0];
 const results=useMemo(()=>query.trim()?groups.flatMap(g=>g.items.filter(i=>(i.en+" "+i.zh).toLowerCase().includes(query.trim().toLowerCase())).map(i=>({group:g,item:i}))).slice(0,24):[],[query]);
 function go(g:Group,id?:string){const index=g.items.findIndex(i=>i.id===id);setGroupId(g.id);setPage(Math.floor(Math.max(0,index)/pageSize));setSelected(id||g.items[0].id);setQuery("")}
 function changePage(p:number){setPage(p);setSelected(group.items[p*pageSize].id)}
 return <main className="ng-page" lang={zh?"zh-Hans":"en"}>
 <header className="ng-header"><Link href="/home">← {t("Atlas home","地图首页")}</Link><span>ATLAS / 04</span><button onClick={()=>setZh(v=>!v)}>{zh?"EN":"中文"}</button></header>
 <LivingAtlasNav zh={zh}/>
 <section className="ng-intro"><p className="ng-kicker">{t("THE CARTOGRAPHY OF US / NEURAL GARDEN","联结地图 / 心灵花园")}</p><h1>{t("A garden of","一座生长的")}<br/><em>{t("understanding.","理解花园。")}</em></h1><p>{t("Every concept has two independent roots. Open a bloom to discover what each of you has chosen to share.","每个概念有两个独立的根。打开花朵，探索彼此主动分享的视角。")}</p></section>
 <div className="ng-toolbar"><Link className="ng-open" href="/atlas/cartography?view=classic">{t("Classic view · Notes & history","经典视图 · 笔记与历史")} ↗</Link></div>
 <section className="ng-toolbar"><label>{t("Choose a territory","选择领域")}<select value={group.id} onChange={e=>{const g=groups.find(g=>g.id===e.target.value);if(g)go(g)}}>{groups.map(g=><option key={g.id} value={g.id}>{t(g.en,g.zh)}</option>)}</select></label><label>{t("Find a concept","查找概念")}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Trust, goodwill, freedom…","信任、善意、自由……")}/></label>{query.trim()&&<div className="ng-results">{results.length?results.map(r=><button key={r.item.id} onClick={()=>go(r.group,r.item.id)}>{t(r.item.en,r.item.zh)}<small>{t(r.group.en,r.group.zh)}</small></button>):<p>{t("No matching concepts","没有匹配的概念")}</p>}</div>}</section>
 {error&&<p className="ng-notice" role="alert">{error} {t("Retrying automatically.","自动重试。")}</p>}{!archive&&!error&&<p className="ng-notice" role="status">{t("Loading your saved perspectives…","正在加载双方的视角……")}</p>}
 <div className="ng-stage"><div className="ng-stage-heading"><span>{t(group.en,group.zh)}</span><button disabled={!!reduced} aria-pressed={!moving} onClick={()=>setPaused(p=>!p)}>{reduced?t("Reduced motion","减少动态"):paused?t("Resume","继续"):t("Pause","暂停")}</button></div>
 <Garden key={group.id+":"+current} items={visible} answers={answers} selected={item.id} onSelect={setSelected} moving={moving} zh={zh} loaded={!!archive}/>
 <div className="ng-legend"><span><i style={{background:gold}}/>Danny</span><span><i style={{background:green}}/>Mia</span><span>{t("Filled bud = recorded","实心花蕾 = 已记录")}</span></div><p className="ng-hint">{t("Tap a bloom or the garden to send a ripple through the branches.","触碰花朵或花园，让光波穿过枝叶。")}</p></div>
 {pages>1&&<div className="ng-pager"><button disabled={current===0} onClick={()=>changePage(current-1)}>← {t("Previous","上一页")}</button><span>{current+1} / {pages}</span><button disabled={current===pages-1} onClick={()=>changePage(current+1)}>{t("Next blooms","下一页")} →</button></div>}
 <div className="ng-index" aria-label={t("Concept list","概念列表")}>{visible.map((i,k)=><button key={i.id} aria-pressed={i.id===item.id} onClick={()=>setSelected(i.id)}><small>{k+1}</small>{t(i.en,i.zh)}</button>)}</div>
 <AnimatePresence mode="wait"><motion.section key={item.id} className="ng-reading" initial={moving?{opacity:0,y:10}:false} animate={{opacity:1,y:0}} exit={moving?{opacity:0,y:-6}:undefined} transition={{duration:moving?.23:0}}><p className="ng-kicker">{t("A CLOSER LOOK","深入探索")}</p><h2>{t(item.en,item.zh)}</h2>{item.prompt&&<p className="ng-prompt">{zh?(item.prompt.split(" / ")[1]||item.prompt):item.prompt.split(" / ")[0]}</p>}
 <div className="ng-perspectives">{people.map((p,i)=>{const a=answers[item.id]?.[p],choice=catalog.choices.find(c=>c[0]===a?.choice);return <article key={p}><span style={{color:i?green:gold}}>{p}</span><p>{!archive?t("Awaiting data","等待数据"):choice?t(choice[1],choice[2]):a?t("Reflection recorded","已记录感想"):t("Not recorded yet","尚未记录")}</p>{a?.reflection&&<p className="ng-reflection">{a.reflection}</p>}{a?.at&&<small>{new Date(a.at).toLocaleDateString()}</small>}</article>})}</div>
 <Link className="ng-open" href={"/atlas/cartography?item="+encodeURIComponent(item.id)}>{t("Open this concept · Add a reflection","打开概念 · 记录感想")} ↗</Link></motion.section></AnimatePresence>
 <footer>{official?t("CARTOGRAPHY · NEURAL GARDEN","联结地图 · 心灵花园"):t("EXPERIMENT 04 · NEURAL GARDEN","实验 04 · 心灵花园")}<br/>{t("Each bloom is equal. Branches and light indicate navigation and recorded perspectives, never relationship strength or emotional scores. No stored answers are changed by playing with the garden.","每朵花平等。枝叶和光芒仅表示导航与记录，不表示关系强度或情绪评分。互动不会修改保存的回答。")}</footer>
 </main>
}
