"use client";
import {useEffect,useRef,useState} from "react";
import {motion,AnimatePresence,useReducedMotion} from "motion/react";
import Link from "next/link";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import {PresencePulse} from "@/components/presence-pulse";

const gestures=[
 {id:"wave",en:"Wave",zh:"光波",hint:"A little hello",cn:"小小的问候",color:"#9fd8d2",symbol:"∿"},
 {id:"warmth",en:"Warmth",zh:"温暖",hint:"A moment of warmth",cn:"一份温暖",color:"#f1bf85",symbol:"♡"},
 {id:"spark",en:"Spark",zh:"星火",hint:"A playful spark",cn:"俏皮的星火",color:"#e1c6fa",symbol:"✦"},
 {id:"stillness",en:"Stillness",zh:"宁静",hint:"A quiet moment",cn:"片刻宁静",color:"#b7cbf1",symbol:"◌"},
] as const;
type Gesture=typeof gestures[number]["id"];
type Signal={id:string;mine:boolean;gesture:Gesture;at:string};
type Person="Danny"|"Mia";
const getGesture=(id:Gesture)=>gestures.find(g=>g.id===id)||gestures[0];
const isSignal=(x:unknown):x is Signal=>!!x&&typeof x==="object"&&"id" in x&&typeof x.id==="string"&&"mine" in x&&typeof x.mine==="boolean"&&"gesture" in x&&gestures.some(g=>g.id===x.gesture)&&"at" in x&&typeof x.at==="string"&&Number.isFinite(Date.parse(x.at));
function Sky({self,event,moving,gesture,send,busy,zh}:{self:Person;event:Signal|null;moving:boolean;gesture:Gesture;send:()=>void;busy:boolean;zh:boolean}){
 const colorA="#e6b789",colorB="#8dd4c9",ownX=self==="Danny"?95:265,otherX=360-ownX;
 const from=event?.mine?ownX:otherX,to=360-from,g=getGesture(event?.gesture||gesture),color=g.color;
 const duration=event?.gesture==="stillness"?3:2;
 return <div className="rs-sky">
 <svg viewBox="0 0 360 290" className="rs-art" aria-hidden="true">
  <defs>
   <radialGradient id="rs-a"><stop stopColor="#fff0cd"/><stop offset=".23" stopColor="#eec28f"/><stop offset=".63" stopColor="#a66f4b" stopOpacity=".43"/><stop offset="1" stopColor="#b88c66" stopOpacity="0"/></radialGradient>
   <radialGradient id="rs-b"><stop stopColor="#ecfff6"/><stop offset=".23" stopColor="#9cddd0"/><stop offset=".63" stopColor="#428d84" stopOpacity=".43"/><stop offset="1" stopColor="#88c7b9" stopOpacity="0"/></radialGradient>
   <radialGradient id="rs-center"><stop stopColor="#517b83" stopOpacity=".26"/><stop offset="1" stopColor="#15252f" stopOpacity="0"/></radialGradient>
   <linearGradient id="rs-thread"><stop stopColor={colorA} stopOpacity=".45"/><stop offset=".5" stopColor="#dde1c8" stopOpacity=".2"/><stop offset="1" stopColor={colorB} stopOpacity=".45"/></linearGradient>
  </defs>
  <ellipse cx="180" cy="142" rx="180" ry="130" fill="url(#rs-center)"/>
  {Array.from({length:70},(_,i)=><circle key={i} cx={(i*137.51+17)%360} cy={(i*73.13+8)%290} r={i%9===0?1.1:.5} fill="#d8e3df" opacity={.15+i%5*.11}/>)}
  {[0,1,2].map(i=><motion.path key={i} d={"M95 140 Q180 "+(110+i*20)+" 265 140"} stroke="url(#rs-thread)" fill="none" strokeWidth=".8" animate={{opacity:moving?[.45,.85,.45]:.65}} transition={{duration:5+i,repeat:moving?Infinity:0}}/>)}
  {[95,265].map((x,i)=><g key={x}>
   {[33,46,62].map((r,j)=><motion.circle key={r} cx={x} cy="140" r={r} stroke={i?colorB:colorA} fill="none" strokeWidth=".65" initial={false} animate={{opacity:moving?[.1,.45,.1]:.24,r:moving?[r,r+5,r]:r}} transition={{duration:4+j,delay:j*.4,repeat:moving?Infinity:0,ease:"easeInOut"}}/>)}
   <motion.circle cx={x} cy="140" r="61" fill={i?"url(#rs-b)":"url(#rs-a)"} initial={false} animate={{opacity:moving?[.76,1,.76]:.9}} transition={{duration:5+i,repeat:moving?Infinity:0,ease:"easeInOut"}}/>
   <circle cx={x} cy="140" r="19" stroke={i?colorB:colorA} fill="none" strokeOpacity=".8" strokeWidth=".8"/>
   <text x={x} y="144" textAnchor="middle" fontSize="15" fill="#162a32">{i?"✦":"✧"}</text>
   <text x={x} y="226" fontSize="11" letterSpacing="1.6" textAnchor="middle" fill={i?colorB:colorA}>{i?"MIA":"DANNY"}</text>
   <text x={x} y="242" fontSize="9" textAnchor="middle" fill="#beced0">{x===ownX?(zh?"你的光":"YOUR LIGHT"):(zh?"彼此的光":"THEIR LIGHT")}</text>
  </g>)}
  {event&&moving&&<g key={event.id}>
   {[0,1,2].map(i=><motion.circle key={"ring"+i} cx={from} cy="140" stroke={color} fill="none" strokeWidth={1.2} initial={{r:20,opacity:.85}} animate={{r:125,opacity:0}} transition={{duration:duration,delay:i*.17,ease:"easeOut"}}/>)}
   <motion.path d={"M"+from+" 140 Q180 "+(event.gesture==="spark"?65:102)+" "+to+" 140"} stroke={color} strokeLinecap="round" strokeWidth={event.gesture==="warmth"?3:1.7} fill="none" initial={{pathLength:0,opacity:0}} animate={{pathLength:1,opacity:[0,1,0]}} transition={{duration:duration,ease:"easeInOut"}}/>
   {Array.from({length:event.gesture==="spark"?26:14},(_,i)=><motion.circle key={i} cx={from} cy={140} r={i%3===0?2:1.1} fill={color} initial={{x:0,y:0,opacity:0}} animate={{x:[0,(to-from)*.52,to-from+Math.cos(i*2.4)*22],y:[0,Math.sin(i*2.4)*36,Math.sin(i*2.4)*19],opacity:[0,.95,0]}} transition={{duration:duration+.24,delay:i*.025,ease:"easeInOut"}}/>)}
   {[0,1,2].map(i=><motion.circle key={"arrival"+i} cx={to} cy="140" stroke={color} fill="none" strokeWidth="1.5" initial={{r:17,opacity:0}} animate={{r:76,opacity:[0,.9,0]}} transition={{duration:1.6,delay:duration*.65+i*.18,ease:"easeOut"}}/>)}
  </g>}
 </svg>
 <button type="button" className="rs-orb-touch" style={{left:(ownX/360*100)+"%"}} disabled={busy} onClick={send} aria-label={zh?"发送选中的光之手势":"Send selected light gesture"}><span className="rs-sr">{zh?"发送":"Send"}</span></button>
 <p className="rs-sky-label">{zh?"触碰你的光球，传递光芒":"TOUCH YOUR SPHERE TO SEND LIGHT"}</p>
 </div>
}
export default function Resonance({spaceId,self}:{spaceId:string;self:Person}){
 const [gesture,setGesture]=useState<Gesture>("wave"),[event,setEvent]=useState<Signal|null>(null),[signals,setSignals]=useState<Signal[]>([]),[connected,setConnected]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[paused,setPaused]=useState(false),[zh,setZh]=useState(false);
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 const seen=useRef(new Set<string>()),lastPoll=useRef(0),sending=useRef(false);
 const key="atlas-resonance-seen-v1:"+spaceId+":"+self;
 const partner=self==="Danny"?"Mia":"Danny";
 const t=(en:string,cn:string)=>zh?cn:en;
 useEffect(()=>{
  try{const saved=localStorage.getItem(key);if(saved){const ids=JSON.parse(saved);if(Array.isArray(ids))seen.current=new Set(ids.filter(x=>typeof x==="string").slice(-30))}}catch{}
  let live=true,polling=false;const controller=new AbortController();
  async function load(){if(document.hidden||polling)return;polling=true;const started=Date.now();
   try{const r=await fetch("/api/resonance",{cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!r.ok)throw Error("Connection unavailable.");const value=await r.json();if(!live||started<lastPoll.current)return;const next:Signal[]=Array.isArray(value.signals)?value.signals.filter(isSignal):[];setSignals(next);setConnected(true);setError("");
    const incoming=next.filter(s=>!s.mine&&!seen.current.has(s.id)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
    if(incoming){seen.current.add(incoming.id);try{localStorage.setItem(key,JSON.stringify([...seen.current].slice(-30)))}catch{}if(Date.now()-Date.parse(incoming.at)<86400000){setEvent(incoming);setNotice("received")}}
   }catch(e){if(live&&!controller.signal.aborted){setConnected(false);setError("Connection interrupted. Retrying automatically.")}}finally{polling=false}
  }
  void load();const timer=window.setInterval(load,2500);window.addEventListener("focus",load);document.addEventListener("visibilitychange",load);
  return()=>{live=false;controller.abort();clearInterval(timer);window.removeEventListener("focus",load);document.removeEventListener("visibilitychange",load)}
 },[key]);
 async function send(){
  if(sending.current)return;sending.current=true;setBusy(true);setError("");setNotice("");
  try{const r=await fetch("/api/resonance",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({gesture})});const data=await r.json();if(!r.ok||!isSignal(data.signal))throw Error(data.error||"Unable to send.");
   const s=data.signal as Signal;lastPoll.current=Date.now();setSignals(old=>[...old.filter(x=>!x.mine),s]);setEvent(s);setNotice("sent");
  }catch(e){setError(e instanceof Error?e.message:"Unable to send.")}finally{window.setTimeout(()=>{sending.current=false;setBusy(false)},3000)}
 }
 const newest=(mine:boolean)=>signals.filter(s=>s.mine===mine).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
 return <main className="rs-page" lang={zh?"zh-Hans":"en"}>
 <header className="rs-header"><Link href="/home">← {t("Atlas home","地图首页")}</Link><span>ATLAS / 06</span><button onClick={()=>setZh(v=>!v)}>{zh?"EN":"中文"}</button></header>
 <LivingAtlasNav zh={zh}/>
 <section className="rs-intro"><p className="rs-kicker">{t("LIVE RESONANCE / 共鸣","实时共鸣 / LIVE RESONANCE")}</p><h1>{t("A little light.","一点光。")}<br/><em>{t("Across distance.","跨越距离。")}</em></h1><p>{t("Send a quiet gesture, without needing to find the words.","无需寻找言语，传递一个轻轻的手势。")}</p><PresencePulse spaceId={spaceId}/><p className="rs-status"><span style={{background:connected?"#9ed7be":"#d5a47e"}}/>{connected?t("Connected to your private space","已连接私人空间"):t("Connecting…","连接中……")}</p></section>
 <Sky self={self} event={event} moving={moving} gesture={gesture} send={send} busy={busy} zh={zh}/>
 <div className="rs-notice" role="status" aria-live="polite"><AnimatePresence mode="wait"><motion.p key={(event?.id||"ready")+notice} initial={moving?{opacity:0,y:5}:false} animate={{opacity:1,y:0}} exit={moving?{opacity:0}:undefined} transition={{duration:.25}}>{notice==="received"&&event?(zh?partner+" 送来"+getGesture(event.gesture).zh:partner+" sent you "+getGesture(event.gesture).en.toLowerCase()+"."):notice==="sent"?t("Your gesture is saved in your shared space.","你的手势已发送到共享空间。"):t("Choose a gesture and touch your light.","选择手势，触碰你的光。")}</motion.p></AnimatePresence></div>
 <section className="rs-gestures"><p className="rs-kicker">{t("CHOOSE YOUR GESTURE","选择你的手势")}</p><div className="rs-grid">{gestures.map(g=><motion.button key={g.id} type="button" aria-pressed={gesture===g.id} onClick={()=>setGesture(g.id)} whileTap={moving?{scale:.97}:undefined} style={{"--gesture":g.color} as React.CSSProperties}><span className="rs-symbol">{g.symbol}</span><strong>{zh?g.zh:g.en}</strong><small>{zh?g.cn:g.hint}</small></motion.button>)}</div>
 <div className="rs-send-row"><button className="rs-send" disabled={busy} onClick={send}>{busy?t("Let the light settle…","让光慢慢平息……"):t("Send "+getGesture(gesture).en.toLowerCase(),"发送"+getGesture(gesture).zh)} ✧</button><button disabled={!!reduced} aria-pressed={!moving} className="rs-pause" onClick={()=>setPaused(p=>!p)}>{reduced?t("Reduced motion","减少动态"):paused?t("Resume","继续"):t("Pause","暂停")}</button></div>
 {error&&<p className="rs-error" role="alert">{error}</p>}</section>
 <section className="rs-last"><p className="rs-kicker">{t("LATEST GESTURES","最近的手势")}</p>{[true,false].map(mine=>{const s=newest(mine);return <div key={String(mine)}><span>{mine?self:partner}</span>{s?<><strong style={{color:getGesture(s.gesture).color}}>{zh?getGesture(s.gesture).zh:getGesture(s.gesture).en}</strong><small>{new Date(s.at).toLocaleString()}</small></>:<small>{t("No gesture yet","还没有手势")}</small>}</div>})}</section>
 <footer>{t("Open Resonance on both phones to see gestures arrive. Only the latest gesture from each person is retained. No read receipts, sound, or push alerts. Gestures are optional, with no expectation of a reply.","在两部手机上打开共鸣，观看手势抵达。仅保留每个人最新的手势。没有已读回执、声音或推送。手势是自愿的，无需回复。")}</footer>
 </main>;
}
