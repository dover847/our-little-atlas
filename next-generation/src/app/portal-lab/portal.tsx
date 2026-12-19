"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import {useEffect,useMemo,useRef,useState} from "react";
import {animate,AnimatePresence,motion,useReducedMotion} from "motion/react";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import {PresencePulse} from "@/components/presence-pulse";
const PortalScene=dynamic(()=>import("./portal-scene"),{ssr:false,loading:()=> <p className="po-webgl-note">Opening the spatial portals…</p>});
type Activity={id:number;title:string;description:string;category:string};
type Spin={id:number;who:string;at:string};
type Atlas={activities:Activity[];spins:Spin[];selected:number|null};
const chapters=[
 {id:"Mind Experiments",short:"Mind",zh:"思想",color:"#a6bddf",symbol:"✧"},
 {id:"Writing & Creation",short:"Create",zh:"创作",color:"#e3bd89",symbol:"✎"},
 {id:"Two Places, One Moment",short:"Explore",zh:"探索",color:"#87d5c5",symbol:"◇"},
 {id:"Games & Nonsense",short:"Play",zh:"玩乐",color:"#e2a4bc",symbol:"✦"},
 {id:"Closeness & Affection",short:"Closeness",zh:"温情",color:"#d1b2df",symbol:"♡"},
 {id:"Music, Art & Culture",short:"Culture",zh:"文化",color:"#e0c7a2",symbol:"♫"},
 {id:"Growing Together",short:"Growth",zh:"成长",color:"#b6d399",symbol:"❋"},
 {id:"other",short:"Inventions",zh:"新创意",color:"#a9d8e4",symbol:"⊹"},
] as const;
const chapterOf=(a:Activity)=>chapters.find(c=>c.id===a.category)?.id||"other";
export default function Portal({spaceId}:{spaceId:string}){
 const [atlas,setAtlas]=useState<Atlas|null>(null),[category,setCategory]=useState("all"),[angle,setAngle]=useState(0),[result,setResult]=useState<Activity|null>(null),[spinning,setSpinning]=useState(false),[error,setError]=useState(""),[zh,setZh]=useState(false),[paused,setPaused]=useState(false),[three,setThree]=useState(false),[reveal,setReveal]=useState(0),[active,setActive]=useState("");
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 const angleRef=useRef(0),busy=useRef(false),alive=useRef(false),animation=useRef<ReturnType<typeof animate>|null>(null),drag=useRef<{id:number;x:number;angle:number}|null>(null);
 const t=(en:string,cn:string)=>zh?cn:en;
 const activities=atlas?.activities||[];
 const categories=useMemo(()=>[...new Set((atlas?.activities||[]).map(a=>a.category))].sort(),[atlas]);
 const gates=useMemo(()=>chapters.filter(c=>c.id!=="other"||activities.some(a=>chapterOf(a)==="other")),[atlas]);
 const candidates=activities.filter(a=>category==="all"||a.category===category);
 function turn(v:number){angleRef.current=v;setAngle(v)}
 useEffect(()=>{
  alive.current=true;const controller=new AbortController();let polling=false;
  async function refresh(){
   if(document.hidden||polling||busy.current)return;polling=true;
   try{const res=await fetch("/api/legacy/state",{cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!res.ok)throw Error("Unable to load the shared activities.");const data=await res.json() as Atlas;if(!Array.isArray(data.activities))throw Error("The shared activity collection is unavailable.");if(alive.current&&!busy.current){setAtlas(data);setError("");}}
   catch(e){if(alive.current&&!controller.signal.aborted)setError(e instanceof Error?e.message:"Atlas unavailable.");}finally{polling=false;}
  }
  void refresh();const timer=window.setInterval(refresh,12000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
  return()=>{alive.current=false;controller.abort();clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);animation.current?.stop()};
 },[]);
 function finish(a:Activity){if(!alive.current)return;setResult(a);setActive(chapterOf(a));setReveal(v=>v+1);setSpinning(false);busy.current=false;}
 async function spin(){
  if(!candidates.length||busy.current)return;busy.current=true;setSpinning(true);setError("");setResult(null);setActive("");
  try{const r=await fetch("/api/legacy/spin",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:candidates.map(a=>a.id)})});
   const v=await r.json() as {selected?:number;error?:string};if(!r.ok||typeof v.selected!=="number")throw Error(v.error||"The spin could not be saved.");
   const a=candidates.find(a=>a.id===v.selected);if(!a)throw Error("The selected activity changed. Open the original wheel.");
   if(!alive.current)return;
   const index=gates.findIndex(g=>g.id===chapterOf(a)),offset=-360*Math.max(0,index)/gates.length;
   const end=Math.ceil((angleRef.current+720-offset)/360)*360+offset;
   if(!moving){turn(end);finish(a);return}
   animation.current=animate(angleRef.current,end,{duration:3.2,ease:[.12,.68,.17,1],onUpdate:turn,onComplete:()=>finish(a)});
  }catch(e){if(alive.current){setError(e instanceof Error?e.message:"The portal could not open.");setSpinning(false);busy.current=false;}}
 }
 function preview(id:string){if(busy.current)return;const i=gates.findIndex(g=>g.id===id);if(i<0)return;setActive(id);animation.current?.stop();const offset=-i*360/gates.length,near=offset+Math.round((angleRef.current-offset)/360)*360;if(moving)animation.current=animate(angleRef.current,near,{duration:.55,ease:"easeOut",onUpdate:turn});else turn(near);}
 function down(e:React.PointerEvent<HTMLDivElement>){if(busy.current||e.button!==0||!moving)return;animation.current?.stop();drag.current={id:e.pointerId,x:e.clientX,angle:angleRef.current};e.currentTarget.setPointerCapture(e.pointerId)}
 function move(e:React.PointerEvent<HTMLDivElement>){if(drag.current?.id===e.pointerId)turn(drag.current.angle+(e.clientX-drag.current.x)*1.15)}
 function release(e:React.PointerEvent<HTMLDivElement>){if(drag.current?.id===e.pointerId)drag.current=null}
 const recent=(atlas?.spins||[]).slice(0,4);
 const selectedGate=gates.find(g=>g.id===active);
 return <main className="po-page" lang={zh?"zh-Hans":"en"}>
 <header className="po-header"><Link href="/wheel">← {t("Classic wheel","经典转盘")}</Link><span>ATLAS / 07</span><button onClick={()=>setZh(v=>!v)}>{zh?"EN":"中文"}</button></header>
 <LivingAtlasNav zh={zh}/>
 <section className="po-intro"><p className="po-kicker">{t("THE PORTAL OF POSSIBILITIES","可能性之门")}</p><h1>{t("Somewhere","通往未知的")}<br/><em>{t("unexplored.","地方。")}</em></h1><p>{t("Turn the ring of possibilities. Let a new shared adventure find you.","旋转可能性之环，让新的共同冒险找到你。")}</p><PresencePulse spaceId={spaceId}/></section>
 <div className="po-filter"><label>{t("Choose your world","选择世界")}<select disabled={spinning||!atlas} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t("All our adventures","所有冒险")}</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label><span>{candidates.length} {t("possibilities","种可能")}</span></div>
 <div className="po-stage" style={{"--portal-light":selectedGate?.color||"#e5c28f"} as React.CSSProperties}>
 <div className="po-stage-top"><span>{t("DRAG TO ROTATE","拖动旋转")}</span><div><button aria-pressed={!three} disabled={spinning} onClick={()=>setThree(false)}>{t("Lightweight","轻量")}</button><button aria-pressed={three} disabled={spinning} onClick={()=>setThree(true)}>3D</button></div></div>
 <div className="po-space" onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
 {Array.from({length:47},(_,i)=><i key={i} className="po-star" style={{left:((i*137.51+5)%100)+"%",top:((i*73.13+8)%100)+"%",opacity:.15+i%5*.12,width:i%9===0?2:1,height:i%9===0?2:1}}/>)}
 {three?<div className="po-webgl"><PortalScene gates={gates} angle={angle} active={active} spinning={spinning}/></div>:<div className="po-perspective" aria-hidden="true">
 <div className="po-ground"/><div className="po-core"><span>✧</span></div>
 <div className="po-ring" style={{transform:"rotateX(-8deg) rotateY("+angle+"deg)"}}>
 {gates.map((g,i)=><div key={g.id} className={"po-gate"+(active===g.id?" lit":"")} style={{"--gate-color":g.color,transform:"rotateY("+(i*360/gates.length)+"deg) translateZ(var(--portal-radius))"} as React.CSSProperties}><i/><i/><i/><span className="po-gate-symbol">{g.symbol}</span><small>{zh?g.zh:g.short}</small></div>)}
 </div></div>}
 {spinning&&moving&&<div className="po-speed" aria-hidden="true">{Array.from({length:12},(_,i)=><motion.i key={i} initial={{opacity:0,scale:.5}} animate={{opacity:[0,.55,0],scale:[.5,1.4,2.2]}} transition={{duration:1.25,delay:i*.08,repeat:Infinity}} style={{transformOrigin:"center",borderColor:selectedGate?.color||"#d8c5a0"}}/>)}</div>}
 {result&&moving&&<div key={reveal} className="po-burst" aria-hidden="true">{Array.from({length:35},(_,i)=>{const a=i*2.399963;return <motion.i key={i} initial={{x:0,y:0,opacity:1,scale:.8}} animate={{x:Math.cos(a)*(52+i%6*15),y:Math.sin(a)*(52+i%6*15),opacity:0,scale:.3}} transition={{duration:1.2,delay:i%4*.04}} style={{background:selectedGate?.color||"#edd4a6"}}/>})}</div>}
 </div>
 <label className="po-rotate">{t("Rotate","旋转")}<input type="range" min="0" max="360" step="1" value={((angle%360)+360)%360} disabled={spinning} onChange={e=>{animation.current?.stop();turn(Number(e.target.value))}}/></label>
 </div>
 <div className="po-gates">{gates.map(g=><button type="button" key={g.id} disabled={spinning} aria-pressed={g.id===active} onClick={()=>preview(g.id)} style={{"--gate-color":g.color} as React.CSSProperties}><span>{g.symbol}</span>{zh?g.zh:g.short}</button>)}</div>
 <div className="po-actions"><button className="po-spin" disabled={spinning||!candidates.length} onClick={spin}>{spinning?t("Opening the portal…","正在开启……"):t("Open a shared possibility","开启共同的可能性")} ✧</button><button disabled={!!reduced||spinning} aria-pressed={!moving} onClick={()=>setPaused(p=>!p)}>{reduced?t("Reduced motion","减少动态"):paused?t("Resume","继续"):t("Pause","暂停")}</button></div>
 <p className="po-status" role="status">{error||(!atlas?t("Loading our activities…","正在加载活动……"):spinning?t("The shared wheel is choosing an adventure.","共享转盘正在选择冒险。"):t("Opening a portal saves a real shared spin. Exploring the ring does not.","开启之门会保存真实的共享转盘结果。探索圆环不会保存。"))}</p>
 <AnimatePresence mode="wait">{result&&<motion.article key={reveal} className="po-result" initial={moving?{opacity:0,y:14,scale:.96}:false} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0}} transition={{duration:moving?.4:0}}><p className="po-kicker">{t("YOUR NEXT SHARED ADVENTURE","下一次共同冒险")} · {result.category}</p><h2>{result.title}</h2><p>{result.description}</p><Link href={"/atlas?tab=library&activity="+result.id}>{t("Open activity and shared notes","打开活动与共同笔记")} ↗</Link></motion.article>}</AnimatePresence>
 <section className="po-history"><p className="po-kicker">{t("RECENT SHARED SPINS","最近的共同转盘")}</p>{recent.length?recent.map((s,i)=><div key={s.at+"-"+i}><span>{activities.find(a=>a.id===s.id)?.title||t("Shared adventure","共同冒险")}</span><small>{s.who} · {new Date(s.at).toLocaleDateString()}</small></div>):<p>{t("Your first spin will appear here.","第一次转动将显示在这里。")}</p>}</section>
 <Link className="po-classic" href="/wheel">{t("Return to the original activity wheel","返回原始活动转盘")} ↗</Link>
 <footer>{t("EXPERIMENT 07 · PORTAL OF POSSIBILITIES","实验 07 · 可能性之门")}<br/>{t("The same shared activities and spin history. A new way to discover them.","相同的共享活动与转盘历史。全新的探索方式。")}</footer>
 </main>
}
