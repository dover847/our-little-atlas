"use client";
import Link from "next/link";
import {useEffect,useMemo,useRef,useState} from "react";
import {AnimatePresence,motion,useReducedMotion} from "motion/react";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
type Entry={id:string;title:string;body:string;kind:string;at:string};
const demo:Entry={id:"sample",title:"A little room for discovery",body:"Some days are made of small discoveries. A familiar sky looks different, a thought becomes a conversation, a few words become something worth keeping.\n\nThere is room here for everything still unwritten.",kind:"Demonstration",at:""};
type Ink={x:number;y:number;vx:number;vy:number;r:number;life:number;phase:number;color:string};
const palettes=[{name:"Amber",zh:"琥珀",paper:"#f2e5ca",ink:"#76503d",accent:"#8c5835",drop:"#a66e43"},{name:"Jade",zh:"碧玉",paper:"#e4eadd",ink:"#29483f",accent:"#336854",drop:"#629881"},{name:"Indigo",zh:"靛蓝",paper:"#e2e6ee",ink:"#344467",accent:"#485c87",drop:"#637db4"}] as const;
function InkSurface({color,moving,seed,clear}:{color:string;moving:boolean;seed:string;clear:number}){
 const canvas=useRef<HTMLCanvasElement>(null),reset=useRef<()=>void>(()=>{});
 useEffect(()=>{reset.current()},[clear]);
 useEffect(()=>{
  const el=canvas.current;if(!el)return;const ctx=el.getContext("2d");if(!ctx)return;
  let w=0,h=0,frame=0,last=0,disposed=false,drops:Ink[]=[],drag:{id:number;x:number;y:number;at:number}|null=null;
  function resize(){if(!el||!ctx)return;const r=el.getBoundingClientRect();w=Math.round(r.width);h=Math.round(r.height);if(!w||!h)return;const ratio=Math.min(devicePixelRatio||1,1.5);el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);drops=[];draw(0)}
  function bloom(x:number,y:number,strength=1){
   if(!moving)return;
   for(let i=0;i<11;i++){const a=i*2.399963+Math.random()*.35,v=(.4+Math.random()*1.5)*strength;drops.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:7+Math.random()*14,life:1,phase:i*1.73,color})}
   if(drops.length>165)drops=drops.slice(-165);start();
  }
  function draw(dt:number){
   if(!ctx)return;ctx.clearRect(0,0,w,h);
   for(const p of drops){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.982,dt);p.vy*=Math.pow(.982,dt);p.r+=.22*dt;p.life-=.0034*dt;
    const a=Math.max(0,p.life),r=p.r;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.phase);ctx.scale(1,.6+Math.sin(p.phase)*.13);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,p.color+"50");g.addColorStop(.42,p.color+"25");g.addColorStop(1,p.color+"00");
    ctx.globalAlpha=Math.min(1,a*1.3);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    ctx.restore();
    // Fine capillary veins inside each spreading drop.
    ctx.globalAlpha=a*.16;ctx.strokeStyle=p.color;ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(p.x+Math.cos(p.phase)*r*.5,p.y+Math.sin(p.phase)*r*.2,p.x+Math.cos(p.phase+.3)*r*.8,p.y+Math.sin(p.phase+.3)*r*.8);ctx.stroke();
   }
   ctx.globalAlpha=1;drops=drops.filter(p=>p.life>0);
  }
  function tick(now:number){frame=0;if(disposed||document.hidden)return;const dt=last?Math.min(2,(now-last)/16.667):1;last=now;draw(dt);if(drops.length)frame=requestAnimationFrame(tick)}
  function start(){if(!frame&&!disposed&&moving&&!document.hidden){last=0;frame=requestAnimationFrame(tick)}}
  function pos(e:PointerEvent){const b=el!.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
  function down(e:PointerEvent){if(!moving||drag||e.button!==0)return;const p=pos(e);drag={id:e.pointerId,...p,at:performance.now()};bloom(p.x,p.y,1.6);el!.setPointerCapture(e.pointerId)}
  function move(e:PointerEvent){if(!drag||e.pointerId!==drag.id)return;const p=pos(e),now=performance.now();if(now-drag.at>65&&Math.hypot(p.x-drag.x,p.y-drag.y)>11){bloom(p.x,p.y,.85);drag={id:e.pointerId,...p,at:now}}}
  function release(e:PointerEvent){if(drag?.id===e.pointerId)drag=null}
  function visibility(){if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;drag=null;drops=[];draw(0)}else if(drops.length)start()}
  reset.current=()=>{drops=[];if(frame)cancelAnimationFrame(frame);frame=0;draw(0)};
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  if(moving){bloom(w*.24,h*.48,1.3);bloom(w*.76,h*.62,.8)}
  el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",release);el.addEventListener("pointercancel",release);el.addEventListener("lostpointercapture",release);document.addEventListener("visibilitychange",visibility);
  return()=>{disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();reset.current=()=>{};el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",release);el.removeEventListener("pointercancel",release);el.removeEventListener("lostpointercapture",release);document.removeEventListener("visibilitychange",visibility)}
 },[color,moving,seed]);
 return <canvas className="ink-canvas" ref={canvas} aria-hidden="true"/>;
}
export default function LivingInk({entries,unavailable}:{entries:Entry[];unavailable:boolean}){
 const [zh,setZh]=useState(false),[palette,setPalette]=useState(0),[selected,setSelected]=useState(entries[0]?.id||demo.id),[query,setQuery]=useState(""),[paused,setPaused]=useState(false),[clear,setClear]=useState(0);
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 const t=(en:string,cn:string)=>zh?cn:en,p=palettes[palette],items=entries.length?entries:[demo],entry=items.find(e=>e.id===selected)||items[0];
 const filtered=useMemo(()=>items.filter(e=>e.title.toLowerCase().includes(query.trim().toLowerCase())),[entries,query]);
 const paragraphs=entry.body.split(/\n\s*\n/).filter(Boolean);
 return <main className="ink-page" lang={zh?"zh-Hans":"en"} style={{"--ink-paper":p.paper,"--ink-text":p.ink,"--ink-accent":p.accent} as React.CSSProperties}>
 <header className="ink-header"><Link href="/atlas/writing">← {t("Writing Studio","书写工作室")}</Link><span>ATLAS / 05</span><button onClick={()=>setZh(v=>!v)}>{zh?"EN":"中文"}</button></header>
 <LivingAtlasNav zh={zh}/>
 <section className="ink-intro"><p className="ink-kicker">{t("LIVING INK / THE READING ROOM","流动墨迹 / 阅读室")}</p><h1>{t("Words that","会流动的")}<br/><em>{t("breathe.","文字。")}</em></h1><p>{t("A quiet place for your shared words, with ink that comes alive at your touch.","让共享文字静静停留，让墨迹随触碰苏醒。")}</p></section>
 {unavailable&&<p className="ink-note" role="alert">{t("Shared writing is unavailable. Showing a fictional example instead.","共享文字暂不可用，现显示示例。")}</p>}
 {!entries.length&&!unavailable&&<p className="ink-note">{t("No shared pages yet. This is a fictional reading sample.","暂无共享文章。以下是虚构的阅读示例。")}</p>}
 <section className="ink-library"><label>{t("Choose a shared page","选择共享文章")}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Search titles…","搜索标题……")}/></label><div className="ink-index">{filtered.length?filtered.map(e=><button key={e.id} aria-pressed={entry.id===e.id} onClick={()=>setSelected(e.id)}><span>{e.kind}</span>{e.title}</button>):<p>{t("No matching titles","没有匹配的标题")}</p>}</div></section>
 <section className="ink-controls"><div className="ink-palettes">{palettes.map((v,i)=><button key={v.name} aria-pressed={palette===i} onClick={()=>setPalette(i)}><i style={{background:v.drop}}/>{t(v.name,v.zh)}</button>)}</div><button disabled={!!reduced} aria-pressed={!moving} onClick={()=>setPaused(v=>!v)}>{reduced?t("Reduced motion","减少动态"):paused?t("Resume","继续"):t("Pause","暂停")}</button></section>
 <AnimatePresence mode="wait"><motion.article key={entry.id} className="ink-sheet" initial={moving?{opacity:0,y:9,scale:.99}:false} animate={{opacity:1,y:0,scale:1}} exit={moving?{opacity:0,y:-7}:undefined} transition={{duration:moving?.32:0}}>
 <div className="ink-art"><InkSurface color={p.drop} moving={moving} seed={entry.id} clear={clear}/><svg viewBox="0 0 340 144" className="ink-strokes" aria-hidden="true"><motion.path d="M12 94 C66 21 106 131 164 77 S268 31 328 87" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" initial={moving?{pathLength:0,opacity:0}:false} animate={{pathLength:1,opacity:.42}} transition={{duration:moving?1.7:0}}/><motion.path d="M19 107 C81 65 107 126 176 92 S269 53 321 97" fill="none" stroke="currentColor" strokeWidth=".75" initial={moving?{pathLength:0,opacity:0}:false} animate={{pathLength:1,opacity:.25}} transition={{duration:moving?2:0}}/><text x="170" y="56" textAnchor="middle" fontSize="32" fontFamily="Georgia, Songti SC, serif" fontStyle="italic" fill="currentColor" opacity=".74">{zh?"墨 · 心 · 字":"ink & thought"}</text></svg><span>{t("TOUCH OR DRAW WITH INK","触碰或用墨绘画")}</span></div>
 <div className="ink-paper-controls"><button onClick={()=>setClear(c=>c+1)}>{t("Clear ink","清除墨迹")}</button><span>{t("Art only · your words stay intact","仅艺术效果 · 文字不变")}</span></div>
 <div className="ink-text"><p className="ink-kicker">{entry.kind}{entry.at&&Number.isFinite(Date.parse(entry.at))?" · "+new Date(entry.at).toLocaleDateString(): ""}</p><h2>{entry.title}</h2><div className="ink-rule" aria-hidden="true"/>{paragraphs.length?paragraphs.map((paragraph,i)=><motion.p key={i} initial={moving&&i<4?{opacity:0,y:4}:false} animate={{opacity:1,y:0}} transition={{duration:moving?.35:0,delay:moving&&i<4?i*.075:0}}>{paragraph}</motion.p>):<p>{t("An unwritten page.","尚未书写的文章。")}</p>}</div>
 </motion.article></AnimatePresence>
 <Link className="ink-edit" href="/atlas/writing">{t("Open the Writing Studio · write or edit","打开书写工作室 · 书写或编辑")} ↗</Link>
 <footer>{t("EXPERIMENT 05 · LIVING INK","实验 05 · 流动墨迹")}<br/>{t("Only shared writing is displayed here. Ink and paper choices are local to this visit; nothing changes your stored writing.","这里仅展示共享文字。墨迹与纸张设置仅作用于本次访问，不改变保存的文章。")}</footer>
 </main>;
}
