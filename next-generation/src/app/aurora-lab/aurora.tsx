"use client";
import Link from "next/link";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import {useEffect,useRef,useState} from "react";
import {motion,useReducedMotion} from "motion/react";

const people=["Danny","Mia"] as const;
type Person=typeof people[number];
type Weather={color?:string;emoji?:string;label?:string;note?:string;at?:string;expiresAt?:string|null};
type Sky=Partial<Record<Person,Weather>>;
type RGB=[number,number,number];
type Ripple={x:number;y:number;at:number;power:number};
type Trail={x:number;y:number;at:number;color:RGB};
const presets=[
 {name:"Polar dawn",zh:"极地黎明",colors:["#e7af85","#73d7ca"]},
 {name:"Ocean night",zh:"深海之夜",colors:["#628fdc","#74d3e6"]},
 {name:"Amethyst rain",zh:"紫晶雨",colors:["#c295f2","#ed9fbd"]},
 {name:"Forest light",zh:"森林之光",colors:["#d9c785","#8fd6a3"]},
] as const;
const rgb=(hex:string):RGB=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
const rgba=(c:RGB,a:number)=>"rgba("+c.map(v=>Math.round(v)).join(",")+","+Math.min(1,Math.max(0,a))+")";
const mix=(a:RGB,b:RGB,t:number):RGB=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const validColor=(v:unknown,fallback:string)=>typeof v==="string"&&/^#[a-fA-F0-9]{6}$/.test(v)?v:fallback;
function SkyCanvas({colors,moving,energy,signal}:{colors:readonly [string,string];moving:boolean;energy:number;signal:number}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const target=useRef(colors),strength=useRef(energy);
 const pulse=useRef<()=>void>(()=>{}),redraw=useRef<()=>void>(()=>{});
 useEffect(()=>{target.current=colors;if(!moving)redraw.current()},[colors,moving]);
 useEffect(()=>{strength.current=energy;if(!moving)redraw.current()},[energy,moving]);
 useEffect(()=>{if(signal)pulse.current()},[signal]);
 useEffect(()=>{
  const el=canvas.current;if(!el)return;
  const ctx=el.getContext("2d");if(!ctx)return;
  let w=0,h=0,dpr=1,frame=0,last=0,t=0,disposed=false;
  let left=rgb(target.current[0]),right=rgb(target.current[1]);
  let pointer:{id:number;x:number;y:number;lastX:number;lastY:number;lastAt:number}|null=null;
  let waves:Ripple[]=[],trails:Trail[]=[];
  const stars=Array.from({length:100},(_,i)=>({x:((i*137.508+19)%100)/100,y:((i*73.131+7)%100)/100,r:i%11===0?1.3:.65,a:.12+(i%6)*.085}));
  const ridge=Array.from({length:50},(_,i)=>.78+Math.sin(i*.55)*.035+Math.sin(i*.21+1)*.049+Math.cos(i*1.7)*.013);
  function resize(){
   if(!el||!ctx)return;const box=el.getBoundingClientRect();w=Math.round(box.width);h=Math.round(box.height);if(w<1||h<1)return;
   dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1400000/(w*h)));el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);paint(performance.now(),0);
  }
  function impulse(x:number,y:number,now:number,power=1){waves.push({x,y,at:now,power});if(waves.length>14)waves.shift();}
  pulse.current=()=>{if(!moving)return;const n=performance.now();impulse(w*.25,h*.38,n,1.4);impulse(w*.75,h*.38,n,1.4);};
  function disturbance(x:number,y:number,now:number){
   let dy=0;for(const wave of waves){const age=(now-wave.at)/1000,d=Math.hypot(x-wave.x,y-wave.y),front=d-age*215;dy+=Math.sin(front*.063)*Math.exp(-Math.pow(front/72,2))*Math.exp(-age*.6)*wave.power*23;}
   if(pointer){const dx=x-pointer.x,delta=y-pointer.y;dy+=Math.exp(-(dx*dx+delta*delta)/20000)*(pointer.y-y)*.32}
   return dy;
  }
  function paint(now:number,dt:number){
   if(!ctx||w<1||h<1)return;
   const e=strength.current;
   left=mix(left,rgb(target.current[0]),moving?Math.min(1,.065*Math.max(dt,1)):1);
   right=mix(right,rgb(target.current[1]),moving?Math.min(1,.065*Math.max(dt,1)):1);
   const center=mix(left,right,.5);
   waves=waves.filter(r=>now-r.at<2400);trails=trails.filter(r=>now-r.at<1250);
   ctx.globalCompositeOperation="source-over";
   const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#070f20");bg.addColorStop(.55,"#122a38");bg.addColorStop(1,"#0a1920");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   for(let i=0;i<2;i++){const x=w*(i?.82:.18),y=h*.44;const light=ctx.createRadialGradient(x,y,0,x,y,w*.65);light.addColorStop(0,rgba(i?right:left,.18));light.addColorStop(1,"transparent");ctx.fillStyle=light;ctx.fillRect(0,0,w,h);}
   for(const s of stars){ctx.globalAlpha=s.a*(.85+.15*Math.sin(t*.7+s.x*13));ctx.fillStyle="#d7e7f1";ctx.beginPath();ctx.arc(s.x*w,s.y*h*.77,s.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
   // Thin vertical rays create the folded curtain structure of a real aurora.
   ctx.globalCompositeOperation="screen";
   const cols=Math.ceil(w/8);
   for(let band=0;band<3;band++){
    for(let i=0;i<=cols;i++){
     const x=i/cols*w;const f=x/w;const c=mix(left,right,f*f*(3-2*f));
     const wave=Math.sin(f*10.6+t*.53+band*.91)*h*.066+Math.sin(f*20-t*.36+band*.6)*h*.028;
     const y=h*(.27+band*.12)+wave+disturbance(x,h*.4,now)*e;
     const rayHeight=h*(.19+.06*Math.sin(f*21+t*.33+band));
     const shimmer=.68+.32*Math.sin(f*62+t*1.2+band);
     const g=ctx.createLinearGradient(x,y-rayHeight,x,y+rayHeight*.65);
     g.addColorStop(0,rgba(c,0));g.addColorStop(.48,rgba(c,.035*e*shimmer));g.addColorStop(.73,rgba(c,.20*e*shimmer));g.addColorStop(.82,rgba(mix(c,[220,249,228],.25),.4*e*shimmer));g.addColorStop(1,rgba(c,0));
     ctx.fillStyle=g;ctx.fillRect(x-4,y-rayHeight,10,rayHeight*1.65);
    }
    const edge=ctx.createLinearGradient(0,0,w,0);edge.addColorStop(0,rgba(left,.08));edge.addColorStop(.22,rgba(left,.68*e));edge.addColorStop(.5,rgba(center,.62*e));edge.addColorStop(.8,rgba(right,.72*e));edge.addColorStop(1,rgba(right,.08));
    ctx.beginPath();for(let i=0;i<=cols;i++){const x=i/cols*w,f=x/w,y=h*(.27+band*.12)+Math.sin(f*10.6+t*.53+band*.91)*h*.066+Math.sin(f*20-t*.36+band*.6)*h*.028+disturbance(x,h*.4,now)*e+6;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
    ctx.strokeStyle=edge;ctx.lineWidth=band===1?2.2:1.1;ctx.stroke();
   }
   // Mist drifts as one layer beneath the ribbons.
   for(let i=0;i<5;i++){const x=w*(.12+i*.19)+Math.sin(t*.19+i)*w*.09,y=h*(.59+i%2*.07)+Math.cos(t*.25+i)*12+disturbance(x,h*.62,now)*.5;const g=ctx.createRadialGradient(x,y,0,x,y,w*.32);g.addColorStop(0,rgba(mix(left,right,i/4),.11*e));g.addColorStop(1,"transparent");ctx.save();ctx.translate(x,y);ctx.scale(1,.43);ctx.translate(-x,-y);ctx.fillStyle=g;ctx.fillRect(x-w*.35,y-w*.35,w*.7,w*.7);ctx.restore();}
   for(const wave of waves){const age=(now-wave.at)/1000,r=age*215;if(r<1)continue;ctx.beginPath();ctx.ellipse(wave.x,wave.y,r,r*.57,0,0,Math.PI*2);ctx.strokeStyle=rgba(mix(left,right,Math.max(0,Math.min(1,wave.x/w))),.28*Math.max(0,1-age/2.4));ctx.lineWidth=1.3;ctx.stroke();}
   for(let i=1;i<trails.length;i++){const a=trails[i-1],b=trails[i];const age=(now-b.at)/1250;ctx.strokeStyle=rgba(b.color,(1-age)*.68);ctx.lineWidth=2+(1-age)*3;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
   ctx.globalCompositeOperation="source-over";
   // A quiet silhouette grounds the two independent skies in one horizon.
   ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,ridge[0]*h);ridge.forEach((y,i)=>ctx.lineTo(i/(ridge.length-1)*w,y*h));ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle="#0a1823";ctx.fill();
   const water=ctx.createLinearGradient(0,h*.84,0,h);water.addColorStop(0,"#091720");water.addColorStop(1,"#142d38");ctx.fillStyle=water;ctx.fillRect(0,h*.87,w,h*.13);
   for(let i=0;i<18;i++){const y=h*.875+i*h*.0065;ctx.strokeStyle=rgba(mix(left,right,.5),.035+(i%4)*.012);ctx.beginPath();const x=w*.5+Math.sin(i*1.7+t*.25)*w*.1;ctx.moveTo(x-w*(.08+i*.005),y);ctx.lineTo(x+w*(.08+i*.005),y);ctx.stroke()}
  }
  function tick(now:number){frame=0;if(disposed||document.hidden)return;const dt=last?Math.min(2,(now-last)/16.667):1;last=now;if(moving)t+=dt/60;paint(now,moving?dt:0);frame=requestAnimationFrame(tick)}
  function start(){if(!frame&&!disposed&&!document.hidden&&moving){last=0;frame=requestAnimationFrame(tick)}}
  redraw.current=()=>paint(performance.now(),0);
  function position(e:PointerEvent){const r=el!.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
  function down(e:PointerEvent){if(!moving||pointer||e.button!==0)return;const p=position(e),now=performance.now();pointer={id:e.pointerId,...p,lastX:p.x,lastY:p.y,lastAt:now};trails=[{...p,at:now,color:mix(left,right,p.x/w)}];impulse(p.x,p.y,now,1.25);el!.setPointerCapture(e.pointerId);}
  function move(e:PointerEvent){if(!pointer||e.pointerId!==pointer.id||!moving)return;const p=position(e),now=performance.now();pointer.x=p.x;pointer.y=p.y;if(now-pointer.lastAt>80&&Math.hypot(p.x-pointer.lastX,p.y-pointer.lastY)>18){impulse(p.x,p.y,now,.66);pointer.lastAt=now;pointer.lastX=p.x;pointer.lastY=p.y;}const end=trails[trails.length-1];if(!end||Math.hypot(p.x-end.x,p.y-end.y)>5){trails.push({...p,at:now,color:mix(left,right,Math.max(0,Math.min(1,p.x/w)))});if(trails.length>60)trails.shift()}}
  function up(e:PointerEvent){if(pointer&&e.pointerId===pointer.id){if(e.type==="pointerup")impulse(pointer.x,pointer.y,performance.now(),.8);pointer=null}}
  function visibility(){if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;pointer=null;waves=[];trails=[];}else start()}
  const observer=new ResizeObserver(resize);observer.observe(el);resize();start();
  el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);document.addEventListener("visibilitychange",visibility);
  return()=>{disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();pulse.current=()=>{};redraw.current=()=>{};el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("lostpointercapture",up);document.removeEventListener("visibilitychange",visibility)};
 },[moving]);
 return <canvas ref={canvas} className="au-canvas" aria-label="Two aurora curtains in your selected colors. Drag to stir the light."/>
}
export default function Aurora(){
 const [weather,setWeather]=useState<Sky|null>(null),[error,setError]=useState(""),[clock,setClock]=useState(0);
 const [preview,setPreview]=useState<number|null>(null),[paused,setPaused]=useState(false),[energy,setEnergy]=useState(1),[signal,setSignal]=useState(0),[zh,setZh]=useState(false);
 const reduced=useReducedMotion(),moving=!paused&&!reduced;
 const t=(en:string,cn:string)=>zh?cn:en;
 useEffect(()=>{
  let live=true,busy=false;const controller=new AbortController();
  async function load(){if(busy||document.hidden)return;busy=true;try{const res=await fetch("/api/legacy/state",{cache:"no-store",credentials:"same-origin",signal:controller.signal});if(!res.ok)throw Error("Unable to refresh shared weather.");const data=await res.json() as {weather?:Sky};if(live){setWeather(data.weather||{});setClock(Date.now());setError("")}}catch(e){if(live&&!controller.signal.aborted){setWeather(null);setError(e instanceof Error?e.message:"Weather unavailable.")}}finally{busy=false}}
  void load();const timer=window.setInterval(()=>{setClock(Date.now());void load()},15000);window.addEventListener("focus",load);document.addEventListener("visibilitychange",load);
  return()=>{live=false;controller.abort();clearInterval(timer);window.removeEventListener("focus",load);document.removeEventListener("visibilitychange",load)};
 },[]);
 const active=(person:Person)=>{const w=weather?.[person];return w&&(!w.expiresAt||Date.parse(w.expiresAt)>clock)?w:undefined};
 const skies=[active("Danny"),active("Mia")];
 const actual:[string,string]=[validColor(skies[0]?.color,"#69879d"),validColor(skies[1]?.color,"#719c91")];
 const colors:readonly [string,string]=preview===null?actual:presets[preview].colors;
 return <main className="au-page" lang={zh?"zh-Hans":"en"}>
  <header className="au-header"><Link href="/universe">← {t("Living Universe","联结宇宙")}</Link><span>ATLAS / 03</span><button onClick={()=>setZh(v=>!v)}>{zh?"EN":"中文"}</button></header>
  <LivingAtlasNav zh={zh}/>
  <section className="au-intro"><p className="au-kicker">{t("EMOTIONAL WEATHER / LIVING AURORA","情绪天气 / 流动极光")}</p><h1>{t("Two skies.","两片天空。")}<br/><em>{t("One horizon.","同一条地平线。")}</em></h1><p>{t("Two colors, freely shared. Touch the light and watch it flow.","两种自由分享的颜色。触碰光芒，看它流动。")}</p></section>
  <div className="au-stage"><SkyCanvas colors={colors} moving={moving} energy={energy} signal={signal}/><div className="au-overlay"><span>{preview===null?"DANNY":t("LEFT SKY","左侧天空")}</span><span>{preview===null?"MIA":t("RIGHT SKY","右侧天空")}</span></div><div className="au-stage-caption">{t("TOUCH · SWEEP · STIR THE LIGHT","触碰 · 滑动 · 搅动光芒")}</div></div>
  <div className="au-controls"><button className="au-pulse" disabled={!moving} onClick={()=>setSignal(s=>s+1)}>{t("Send a wave of light","送出一道光波")} ✧</button><button disabled={!!reduced} aria-pressed={!moving} onClick={()=>setPaused(v=>!v)}>{reduced?t("Reduced motion","减少动态"):paused?t("Resume","继续"):t("Pause","暂停")}</button></div>
  <label className="au-energy">{t("Light intensity","光的强度")} <input type="range" min=".45" max="1.45" step=".05" value={energy} onChange={e=>setEnergy(Number(e.target.value))}/></label>
  <section className="au-skies">{people.map((person,i)=>{const w=skies[i];return <motion.article key={person} style={{"--sky":actual[i]} as React.CSSProperties} initial={false} animate={{borderColor:actual[i]+"88"}} transition={{duration:moving?.7:0}}><span className="au-kicker">{person}</span><span className="au-emoji">{w?.emoji||"○"}</span><h2>{w?.label||(!weather?t("Weather unavailable","天气暂不可用"):t("Not currently shared","暂未分享"))}</h2>{w?.note&&<p>{w.note}</p>}{w?.at&&<small>{t("Shared","分享于")} {new Date(w.at).toLocaleString()}</small>}<span className="au-swatch" style={{background:actual[i]}} aria-hidden="true"/></motion.article>})}</section>
  {error&&<p className="au-note" role="alert">{error} {t("Refreshing while this page is visible.","页面可见时自动重试。")}</p>}
  <section className="au-presets"><p className="au-kicker">{t("LIGHT STUDIES / LOCAL PREVIEWS","光影实验 / 本地预览")}</p><h2>{t("Change the atmosphere","改变氛围")}</h2><p>{t("Experiment with color combinations without changing either person's weather.","尝试不同配色，不会更改任何一方的情绪天气。")}</p><div className="au-palette-grid"><button aria-pressed={preview===null} onClick={()=>setPreview(null)}><i style={{background:"linear-gradient(90deg,"+actual.join(",")+")"}}/>{t("Our actual skies","我们的天空")}</button>{presets.map((p,i)=><button key={p.name} aria-pressed={preview===i} onClick={()=>setPreview(i)}><i style={{background:"linear-gradient(90deg,"+p.colors.join(",")+")"}}/>{t(p.name,p.zh)}</button>)}</div>{preview!==null&&<p className="au-note">{t("Preview only — the two weather records above remain unchanged.","仅预览，双方的天气记录保持不变。")}</p>}</section>
  <Link className="au-link" href="/atlas?tab=weather">{t("Share or change my emotional weather","分享或更改我的情绪天气")} ↗</Link>
  <footer>{t("EXPERIMENT 03 · LIVING AURORA","实验 03 · 流动极光")}<br/>{t("Colors reflect what each person chooses to share. No feelings are inferred. Actual weather refreshes every 15 seconds.","颜色来自双方主动分享，不推断情绪。实际天气每15秒更新。")}</footer>
 </main>;
}
