"use client";
import Link from "next/link";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import {useEffect,useMemo,useRef,useState} from "react";
import {motion,AnimatePresence,useReducedMotion} from "motion/react";

type Memory={id:string;title:string;body:string;at:string;kind:string;photo?:string;who?:string};
type Entry={id:string;title?:string;text?:string;message?:string;type?:string;at?:string;openAt?:string;sealed?:boolean;photo?:string;who?:string};
type Archive={journal?:Entry[];capsules?:Entry[]};
const examples:Memory[]=[
 {id:"demo1",title:"A shared sunrise",body:"Two distant windows, one morning sky.",at:"",kind:"Example memory"},
 {id:"demo2",title:"A small discovery",body:"A little thing that made an ordinary day remarkable.",at:"",kind:"Example memory"},
 {id:"demo3",title:"Somewhere new",body:"A place we have yet to explore.",at:"",kind:"Example memory"},
 {id:"demo4",title:"Words to remember",body:"A thought worth keeping for another day.",at:"",kind:"Example memory"},
 {id:"demo5",title:"The quiet between",body:"A moment of being understood.",at:"",kind:"Example memory"},
 {id:"demo6",title:"A future letter",body:"An imaginary letter from the future.",at:"",kind:"Example memory"},
];
type Node={id:string;x:number;y:number;vx:number;vy:number;phase:number;ring:number;color:string;trail:{x:number;y:number}[]};
type Spark={x:number;y:number;vx:number;vy:number;life:number;color:string};
type Drag={id:number;x:number;y:number;startX:number;startY:number;node:string|null;moved:boolean};
const colors=["#eac68d","#a8d7db","#b6d6b2","#c8b7ed"];
const date=(s:string)=>s&&Number.isFinite(Date.parse(s))?new Date(s).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"";
function Galaxy({items,selected,onSelect,moving,zoom}:{items:Memory[];selected:string;onSelect:(id:string)=>void;moving:boolean;zoom:number}){
 const canvas=useRef<HTMLCanvasElement>(null),selection=useRef(selected),select=useRef(onSelect),zoomRef=useRef(zoom);
 const flare=useRef<(id:string)=>void>(()=>{});
 useEffect(()=>{selection.current=selected;flare.current(selected)},[selected]);
 useEffect(()=>{select.current=onSelect},[onSelect]);
 useEffect(()=>{zoomRef.current=zoom},[zoom]);
 useEffect(()=>{
  const el=canvas.current;if(!el)return;
  const ctx=el.getContext("2d");if(!ctx)return;
  let w=0,h=0,frame=0,last=0,rotation=0,disposed=false,drag:Drag|null=null,stars:Node[]=[],sparks:Spark[]=[],time=0;
  const dust=Array.from({length:110},(_,i)=>({x:((i*137.508+17)%100)/100,y:((i*73.123+11)%100)/100,r:i%12===0?1.6:.65,alpha:.18+i%6*.08}));
  const center=()=>({x:w*.5,y:h*.48});
  function target(n:Node){
   const c=center(),radius=Math.min(w,h)*.38*zoomRef.current,angle=n.phase+rotation+time*(n.ring===1?.08:.045);
   return {x:c.x+Math.cos(angle)*radius*n.ring,y:c.y+Math.sin(angle)*radius*n.ring*.72};
  }
  function rebuild(){
   if(!el||!ctx)return;
   const rect=el.getBoundingClientRect();w=Math.round(rect.width);h=Math.round(rect.height);if(w<1||h<1)return;
   const dpr=Math.min(devicePixelRatio||1,1.5);el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   stars=items.map((m,i)=>{const n:Node={id:m.id,x:0,y:0,vx:0,vy:0,phase:i*2.399963+Math.PI/6,ring:i%2===0?.65:1,color:colors[i%colors.length],trail:[]};const p=target(n);n.x=p.x;n.y=p.y;return n});sparks=[];paint(0);
  }
  function burst(id:string){
   const n=stars.find(n=>n.id===id);if(!n||!moving)return;
   for(let i=0;i<34;i++){const a=i*2.399963,velocity=1+Math.random()*4;sparks.push({x:n.x,y:n.y,vx:Math.cos(a)*velocity,vy:Math.sin(a)*velocity,life:1,color:n.color})}sparks=sparks.slice(-180);
  }
  flare.current=burst;
  function paint(dt:number){
   if(!ctx||w<1||h<1)return;
   const c=center();ctx.clearRect(0,0,w,h);
   const halo=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,Math.max(w,h)*.61);halo.addColorStop(0,"#45657946");halo.addColorStop(.46,"#213e4e36");halo.addColorStop(1,"#09121e00");ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
   for(const d of dust){const x=d.x*w,y=d.y*h;const dx=drag?drag.x-x:0,dy=drag?drag.y-y:0;const force=drag?Math.max(0,1-Math.hypot(dx,dy)/150)*.18:0;ctx.globalAlpha=d.alpha;ctx.fillStyle="#d1e2dc";ctx.beginPath();ctx.arc(x+dx*force,y+dy*force,d.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
   for(const ring of [.65,1]){ctx.beginPath();ctx.ellipse(c.x,c.y,Math.min(w,h)*.38*zoomRef.current*ring,Math.min(w,h)*.38*zoomRef.current*ring*.72,0,0,Math.PI*2);ctx.strokeStyle="#b1cdd127";ctx.lineWidth=1;ctx.setLineDash([2,7]);ctx.stroke();ctx.setLineDash([])}
   for(const n of stars){
    const p=target(n),held=drag?.node===n.id;
    let tx=held&&drag?drag.x:p.x,ty=held&&drag?drag.y:p.y;
    if(drag&&!held){const dx=drag.x-n.x,dy=drag.y-n.y,dist=Math.hypot(dx,dy);if(dist<150){const f=(1-dist/150)*.38;tx+=dx*f;ty+=dy*f;}}
    if(moving){n.vx=(n.vx+(tx-n.x)*.045*dt)*Math.pow(.82,dt);n.vy=(n.vy+(ty-n.y)*.045*dt)*Math.pow(.82,dt);n.x+=n.vx*dt;n.y+=n.vy*dt;if(dt>0&&Math.abs(n.vx)+Math.abs(n.vy)>.2){n.trail.push({x:n.x,y:n.y});if(n.trail.length>17)n.trail.shift()}else if(n.trail.length)n.trail.shift()}else{n.x=tx;n.y=ty;}
   }
   const chosen=stars.find(n=>n.id===selection.current);
   if(chosen)for(const n of stars){if(n===chosen)continue;const g=ctx.createLinearGradient(chosen.x,chosen.y,n.x,n.y);g.addColorStop(0,"#eac68d8a");g.addColorStop(1,"#98cfd115");ctx.strokeStyle=g;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(chosen.x,chosen.y);ctx.quadraticCurveTo(c.x,c.y,n.x,n.y);ctx.stroke()}
   for(const n of stars){
    if(n.trail.length>1){for(let i=1;i<n.trail.length;i++){ctx.strokeStyle=n.color;ctx.globalAlpha=i/n.trail.length*.34;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(n.trail[i-1].x,n.trail[i-1].y);ctx.lineTo(n.trail[i].x,n.trail[i].y);ctx.stroke()}ctx.globalAlpha=1;}
    const active=n.id===selection.current,r=active?13:8;
    const light=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,r*3.7);light.addColorStop(0,n.color+"bc");light.addColorStop(.24,n.color+"43");light.addColorStop(1,n.color+"00");ctx.fillStyle=light;ctx.beginPath();ctx.arc(n.x,n.y,r*3.7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=active?"#fff0cc":n.color;ctx.beginPath();ctx.moveTo(n.x,n.y-r);ctx.quadraticCurveTo(n.x+2,n.y-2,n.x+r,n.y);ctx.quadraticCurveTo(n.x+2,n.y+2,n.x,n.y+r);ctx.quadraticCurveTo(n.x-2,n.y+2,n.x-r,n.y);ctx.quadraticCurveTo(n.x-2,n.y-2,n.x,n.y-r);ctx.fill();
    if(active){ctx.strokeStyle="#f0d3a990";ctx.lineWidth=1;ctx.beginPath();ctx.arc(n.x,n.y,23,0,Math.PI*2);ctx.stroke()}
    ctx.font="11px system-ui, sans-serif";ctx.textAlign="center";ctx.fillStyle="#c5d3d7";ctx.fillText(String(stars.indexOf(n)+1),n.x,n.y+r+15);
   }
   for(const p of sparks){p.life-=.018*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.98,dt);p.vy*=Math.pow(.98,dt);ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,1.4,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;sparks=sparks.filter(p=>p.life>0);
  }
  function tick(now:number){frame=0;if(disposed||document.hidden)return;const dt=last?Math.min(2,(now-last)/16.667):1;last=now;if(moving)time+=dt/60;paint(moving?dt:0);frame=requestAnimationFrame(tick)}
  function start(){if(!frame&&!disposed&&!document.hidden){last=0;frame=requestAnimationFrame(tick)}}
  function pos(e:PointerEvent){const rect=el!.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
  function down(e:PointerEvent){if(drag||e.button!==0)return;const p=pos(e);const hit=stars.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];drag={id:e.pointerId,...p,startX:p.x,startY:p.y,node:hit&&Math.hypot(hit.x-p.x,hit.y-p.y)<31?hit.id:null,moved:false};el!.setPointerCapture(e.pointerId)}
  function move(e:PointerEvent){if(!drag||e.pointerId!==drag.id)return;const p=pos(e);if(Math.hypot(p.x-drag.startX,p.y-drag.startY)>7)drag.moved=true;if(moving&&!drag.node&&drag.moved)rotation+=(p.x-drag.x)*.009;drag.x=p.x;drag.y=p.y;}
  function up(e:PointerEvent){if(!drag||drag.id!==e.pointerId)return;const n=drag.node;if(e.type==="pointerup"&&n){if(n===selection.current)burst(n);else select.current(n)}drag=null;}
  function visibility(){if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;drag=null}else start()}
  const observer=new ResizeObserver(rebuild);observer.observe(el);rebuild();start();
  el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);document.addEventListener("visibilitychange",visibility);
  return()=>{disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();flare.current=()=>{};el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("lostpointercapture",up);document.removeEventListener("visibilitychange",visibility)};
 },[items,moving]);
 return <canvas ref={canvas} className="mg-canvas" aria-label="Interactive memory star field. Use the numbered memory buttons below as an alternative."/>
}
export default function MemoryGravity({writing,writingUnavailable}:{writing:Memory[];writingUnavailable:boolean}){
 const [data,setData]=useState<Archive|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[sampleMode,setSampleMode]=useState(false);
 const [selected,setSelected]=useState(""),[page,setPage]=useState(0),[zoom,setZoom]=useState(1),[paused,setPaused]=useState(false);
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 useEffect(()=>{const controller=new AbortController();let live=true;
 async function load(){try{const r=await fetch("/api/legacy/state",{cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!r.ok)throw Error("The original memory collection could not load.");const d=await r.json() as Archive;if(live){setData(d);setError("")}}catch(e){if(live&&!controller.signal.aborted)setError(e instanceof Error?e.message:"Memory collection unavailable.")}finally{if(live)setLoading(false)}}
 void load();return()=>{live=false;controller.abort()};
 },[]);
 const actual=useMemo<Memory[]>(()=>[...writing,...(data?.journal||[]).filter(e=>e.type==="Memory").map(e=>({id:"j-"+e.id,title:e.title||"A little memory",body:e.text||"",at:e.at||"",kind:"Memory",who:e.who})),...(data?.capsules||[]).filter(e=>!e.sealed&&typeof e.openAt==="string"&&Date.parse(e.openAt)<=Date.now()).map(e=>({id:"c-"+e.id,title:e.title||"Opened time capsule",body:e.message||"",at:e.openAt||"",kind:"Opened capsule",who:e.who,photo:typeof e.photo==="string"&&/^https:\/\//.test(e.photo)?e.photo:undefined}))].sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0)),[writing,data]);
 const demo=sampleMode||(!loading&&actual.length===0);
 const all=demo?examples:actual,pages=Math.max(1,Math.ceil(all.length/9)),current=Math.min(page,pages-1);
 const visible=useMemo(()=>all.slice(current*9,current*9+9),[all,current]);
 const chosen=visible.find(m=>m.id===selected)||visible[0];
 return <main className="mg-page">
  <header className="mg-header"><Link href="/universe">← Living Universe</Link><span>ATLAS EFFECTS / 02</span></header>
  <LivingAtlasNav/>
  <section className="mg-intro"><p className="mg-kicker">MEMORY UNIVERSE · 记忆宇宙</p><h1>The gravity<br/>of <em>memories.</em></h1><p>Every moment has its own light. Pull one close, and the others follow.</p><div className="mg-mode"><button aria-pressed={!demo} disabled={loading||!actual.length} onClick={()=>{setSampleMode(false);setPage(0);setSelected("")}}>Our memories</button><button aria-pressed={demo} onClick={()=>{setSampleMode(true);setPage(0);setSelected("")}}>Demo stars</button><button className="mg-pause" aria-pressed={!moving} disabled={!!reduced} onClick={()=>setPaused(v=>!v)}>{reduced?"Reduced motion":paused?"Resume":"Pause"}</button></div></section>
  {(error||writingUnavailable)&&<p className="mg-notice">{error||"Shared writing could not load."} You can still explore available entries or demo stars.</p>}
  {loading&&!demo&&<p className="mg-notice" role="status">Loading your shared memories…</p>}
  {demo&&<p className="mg-notice">DEMO MODE — fictional sample memories, not your stored content.</p>}
  <div className="mg-field"><span className="mg-overlay">TAP A STAR · DRAG TO ORBIT · 触碰星辰</span><Galaxy items={visible} selected={chosen?.id||""} onSelect={setSelected} moving={moving} zoom={zoom}/><div className="mg-field-footer"><span>{all.length} {demo?"sample":"shared"} moments</span><label>Zoom <input aria-label="Zoom orbit" type="range" min=".72" max="1.22" step=".02" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label></div></div>
  <div className="mg-index">{visible.map((m,i)=><button key={m.id} aria-pressed={chosen?.id===m.id} onClick={()=>setSelected(m.id)}><span>{i+1}</span>{m.title}</button>)}</div>
  {pages>1&&<div className="mg-pager"><button disabled={current===0} onClick={()=>setPage(current-1)}>← Earlier page</button><span>{current+1} / {pages}</span><button disabled={current===pages-1} onClick={()=>setPage(current+1)}>Next page →</button></div>}
  <AnimatePresence mode="wait">{chosen&&<motion.article key={chosen.id} className="mg-memory" initial={moving?{opacity:0,y:12,scale:.97}:false} animate={{opacity:1,y:0,scale:1}} exit={moving?{opacity:0,y:-8}:undefined} transition={{duration:moving?.3:0}}><p className="mg-kicker">{chosen.kind}{date(chosen.at)?" · "+date(chosen.at):""}{chosen.who?" · "+chosen.who:""}</p><h2>{chosen.title}</h2>{chosen.photo&&<img src={chosen.photo} alt="Opened capsule photograph" referrerPolicy="no-referrer" loading="lazy"/>}<p className="mg-body">{chosen.body||"A moment worth keeping."}</p>{!demo&&<Link href={chosen.kind==="Shared writing"?"/atlas/writing":"/atlas?tab=memories"}>Open the original collection ↗</Link>}</motion.article>}</AnimatePresence>
  <Link href="/atlas?tab=memories" style={{display:"block",margin:"0 22px 18px",color:"#e7c68f",fontSize:13}}>Open the original memory gallery ↗</Link>
  <footer>EXPERIMENT 02 · GRAVITATIONAL MEMORY FIELD<br/>Read-only experiment. The entrance and the original memory gallery stay unchanged.</footer>
  <style>{`
   .mg-page{max-width:880px;min-height:100dvh;margin:auto;background:radial-gradient(ellipse at 70% 15%,#304e55 0,transparent 50%),#101927;color:#eee9d8;font-family:system-ui,sans-serif;color-scheme:dark;padding-bottom:32px}
   .mg-header{padding:13px 20px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid #bccbd02a;font-size:10px;letter-spacing:.08em;color:#dcc599}.mg-header a{display:flex;min-height:44px;align-items:center}
   .mg-intro{padding:26px 22px 16px}.mg-kicker{font-size:10px;letter-spacing:.17em;line-height:1.7;color:#d5bf97}.mg-intro h1{font-family:Georgia,serif;font-size:clamp(43px,11vw,82px);font-weight:400;letter-spacing:-.06em;line-height:.99;margin:13px 0 16px}.mg-intro h1 em{color:#eac68d}.mg-intro>p:not(.mg-kicker){font-size:14px;line-height:1.6;color:#c2d2d5;max-width:45ch}
   .mg-mode{display:flex;gap:7px;flex-wrap:wrap;margin-top:18px}.mg-mode button,.mg-pager button{border:1px solid #b7c7cd44;border-radius:6px;padding:9px 12px;min-height:44px;font-size:12px;color:#d8e3df}.mg-mode button[aria-pressed=true]{background:#e5c496;color:#1c2933;border-color:#e5c496}.mg-mode .mg-pause{margin-left:auto}.mg-page button:disabled{opacity:.5}
   .mg-field{position:relative;margin:0 12px;border-top:1px solid #b8c7d52b;border-bottom:1px solid #b8c7d52b;background:radial-gradient(ellipse at 48% 50%,#183648a0,transparent 80%);overflow:hidden}
   .mg-overlay{position:absolute;top:12px;left:14px;color:#b6d1d2;font-size:9px;letter-spacing:.13em;pointer-events:none}.mg-canvas{display:block;width:100%;height:clamp(300px,76vw,480px);touch-action:none;cursor:grab}.mg-canvas:active{cursor:grabbing}.mg-field-footer{display:flex;justify-content:space-between;gap:12px;padding:10px 14px 14px;color:#c1d4d6;font-size:11px;align-items:center}.mg-field-footer label{display:flex;align-items:center;gap:8px}.mg-field-footer input{width:95px;accent-color:#e5c496}
   .mg-notice{font-size:11px;color:#c2d1cd;margin:4px 22px 12px;line-height:1.5}.mg-index{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;padding:6px 22px 0}.mg-index button{display:flex;align-items:center;gap:8px;padding:11px 3px;min-height:45px;text-align:left;font-size:12px;color:#c6d6d5;border-bottom:1px solid #b8c7d52b;overflow-wrap:anywhere}.mg-index button span{color:#eac68d;font-size:11px;flex:none;width:18px}.mg-index button[aria-pressed=true]{color:#fff1d4;background:#ead5a514}.mg-pager{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 22px;font-size:11px;color:#c4d3d7}
   .mg-memory{margin:24px 22px 0;border-top:1px solid #d9bf9166;padding:19px 0}.mg-memory h2{font-family:Georgia,serif;color:#f1dfbb;font-size:30px;font-weight:400;line-height:1.12;margin:9px 0 14px;overflow-wrap:anywhere}.mg-body{font-size:14px;line-height:1.8;color:#e2e7df;white-space:pre-wrap;overflow-wrap:anywhere}.mg-memory img{display:block;max-width:100%;max-height:460px;object-fit:contain;margin:13px auto;border-radius:5px}.mg-memory a{display:inline-flex;align-items:center;min-height:44px;color:#e7c68f;font-size:13px;margin-top:9px}
   .mg-page footer{padding:20px 22px;font-size:10px;line-height:1.75;color:#aabdc7;border-top:1px solid #b8c7d52b}.mg-page :is(button,a,input):focus-visible{outline:2px solid #eac68d!important;outline-offset:3px}
   @media(min-width:600px){.mg-intro{padding:34px 40px 22px}.mg-header{padding:16px 40px}.mg-field{margin:0 34px}.mg-index{padding:6px 40px;grid-template-columns:repeat(3,minmax(0,1fr))}.mg-memory{margin:24px 40px 0}.mg-page footer{padding:20px 40px}}
  `}</style>
 </main>;
}
