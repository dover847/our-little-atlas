"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {useReducedMotion} from "motion/react";

const samples=["goodwill","善意","freedom","自由","becoming","联结"];
type Particle={x:number;y:number;homeX:number;homeY:number;vx:number;vy:number;r:number;tone:number};
type Controls={burst:()=>void;reset:()=>void};
export default function ParticleLab(){
 const [word,setWord]=useState(samples[0]);
 const reduced=useReducedMotion();
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const controls=useRef<Controls|null>(null);
 useEffect(()=>{
  const canvas=canvasRef.current;if(!canvas)return;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const mask=document.createElement("canvas"),m=mask.getContext("2d",{willReadFrequently:true});if(!m)return;
  let w=0,h=0,dpr=1,size=70,points:Particle[]=[],frame=0,last=0,activeUntil=0;
  let pointer:{x:number;y:number}|null=null,solid=1,solidGoal=1,disposed=false;
  const font=()=> "italic "+size+"px Georgia, 'Songti SC', 'Noto Serif CJK SC', serif";
  function draw(){
   if(!ctx)return;
   ctx.clearRect(0,0,w,h);
   if(solid>.01){ctx.globalAlpha=solid;ctx.font=font();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#edcf9b";ctx.fillText(word,w/2,h*.47);ctx.globalAlpha=1;}
   if(solid<.995){const alpha=Math.min(1,(1-solid)*1.4);for(const p of points){ctx.globalAlpha=alpha;ctx.fillStyle=p.tone===0?"#fff0c5":p.tone===1?"#9fd8d1":p.tone===2?"#dcb581":"#e8cd9f";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;}
  }
  function rebuild(){
   if(!canvas||!ctx||!m)return;
   const rect=canvas.getBoundingClientRect();w=Math.round(rect.width);h=Math.round(rect.height);if(w<1||h<1)return;
   dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   mask.width=w;mask.height=h;size=Math.min(w*.19,120);m.font=font();
   const measured=m.measureText(word).width;if(measured>w*.83)size*=w*.83/measured;
   m.font=font();m.textAlign="center";m.textBaseline="middle";m.fillStyle="white";m.fillText(word,w/2,h*.47);
   const pixels=m.getImageData(0,0,w,h).data,step=w>650?4:3;
   points=[];for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){if(pixels[(y*w+x)*4+3]>105){const k=points.length;points.push({x,y,homeX:x,homeY:y,vx:0,vy:0,r:step*.34+(k%7===0?.5:0),tone:k%9<2?k%3:3});}}
   if(points.length>2400){const stride=Math.ceil(points.length/2400);points=points.filter((_,i)=>i%stride===0)}
   solid=1;solidGoal=1;pointer=null;activeUntil=0;draw();
  }
  function wake(){if(!frame&&!disposed){last=0;frame=requestAnimationFrame(tick)}}
  function tick(now:number){
   frame=0;if(disposed)return;const dt=last?Math.min(2,(now-last)/16.667):1;last=now;
   const disturbed=now<activeUntil||pointer!==null;solidGoal=disturbed?0:1;
   let motion=0;
   for(const p of points){
    let ax=(p.homeX-p.x)*.018,ay=(p.homeY-p.y)*.018;
    if(pointer){const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);const radius=Math.min(150,w*.38);if(d<radius){const f=(1-d/radius)*5.8,a=d>.1?Math.atan2(dy,dx):p.homeX;ax+=Math.cos(a)*f;ay+=Math.sin(a)*f;}}
    p.vx=(p.vx+ax*dt)*Math.pow(.84,dt);p.vy=(p.vy+ay*dt)*Math.pow(.84,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.x<3){p.x=3;p.vx=Math.abs(p.vx)*.4}if(p.x>w-3){p.x=w-3;p.vx=-Math.abs(p.vx)*.4}if(p.y<3){p.y=3;p.vy=Math.abs(p.vy)*.4}if(p.y>h-3){p.y=h-3;p.vy=-Math.abs(p.vy)*.4}
    motion=Math.max(motion,Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.x-p.homeX)+Math.abs(p.y-p.homeY));
   }
   if(!disturbed&&motion>2)solidGoal=0;
   solid+=(solidGoal-solid)*Math.min(.14*dt,1);
   if(!disturbed&&motion<=2&&solid>.995){solid=1;for(const p of points){p.x=p.homeX;p.y=p.homeY;p.vx=0;p.vy=0}draw();return}
   draw();frame=requestAnimationFrame(tick);
  }
  function burst(x=w/2,y=h*.47){
   if(reduced)return;solid=0;activeUntil=performance.now()+560;
   for(let i=0;i<points.length;i++){const p=points[i],a=Math.atan2(p.y-y,p.x-x)+(Math.random()-.5)*1.1;const force=5+Math.random()*12;p.vx+=Math.cos(a)*force;p.vy+=Math.sin(a)*force;}wake();
  }
  function location(e:PointerEvent){const rect=canvas!.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
  function down(e:PointerEvent){if(reduced)return;pointer=location(e);canvas!.setPointerCapture(e.pointerId);burst(pointer.x,pointer.y)}
  function move(e:PointerEvent){if(reduced)return;if(e.pointerType==="mouse"||e.buttons||e.pressure>0){pointer=location(e);activeUntil=performance.now()+260;wake()}}
  function release(){if(reduced)return;pointer=null;activeUntil=performance.now()+300;wake()}
  function reset(){pointer=null;activeUntil=0;if(frame)cancelAnimationFrame(frame);frame=0;for(const p of points){p.x=p.homeX;p.y=p.homeY;p.vx=0;p.vy=0}solid=1;draw()}
  controls.current={burst:()=>burst(),reset};
  const observer=new ResizeObserver(rebuild);observer.observe(canvas);rebuild();
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);canvas.addEventListener("pointerleave",release);canvas.addEventListener("lostpointercapture",release);
  return()=>{disposed=true;observer.disconnect();if(frame)cancelAnimationFrame(frame);controls.current=null;canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",release);canvas.removeEventListener("pointercancel",release);canvas.removeEventListener("pointerleave",release);canvas.removeEventListener("lostpointercapture",release)};
 },[word,reduced]);
 return <main className="particle-lab">
  <header><Link href="/sign-in">← Atlas entrance</Link><span>TYPE LAB / 01</span></header>
  <div className="pl-content">
   <p className="pl-kicker">INTERACTIVE TYPOGRAPHY · 交互文字</p>
   <h1>Into <em>stardust.</em></h1>
   <p className="pl-intro">Touch the word. Break it into light. Watch it find its shape again.</p>
   <div className="pl-field"><div aria-hidden="true" className="pl-grid"/><span className="pl-caption">01 / PARTICLE DISINTEGRATION</span><canvas ref={canvasRef} aria-label={"Interactive particle text: "+word}/><span className="pl-bottom">{reduced?"Reduced motion enabled · 静态":"TOUCH / DRAG / RELEASE · 触碰 / 拖动 / 松开"}</span></div>
   <div className="pl-actions"><button disabled={!!reduced} onClick={()=>controls.current?.burst()}>Dissolve into light ✧</button><button onClick={()=>controls.current?.reset()}>Reset</button></div>
   <p className="pl-kicker pl-word-label">CHOOSE A WORD · 选择文字</p>
   <div className="pl-words">{samples.map(s=><button key={s} aria-pressed={s===word} onClick={()=>setWord(s)}>{s}</button>)}</div>
   <p className="pl-note">A standalone experiment. Your original Atlas entrance remains unchanged. This page uses demonstration words only.</p>
  </div>
  <style>{`
   .particle-lab{min-height:100dvh;max-width:900px;margin:auto;background:radial-gradient(ellipse at 70% 10%,#294143 0,transparent 60%),#101d28;color:#e9e6d6;font-family:system-ui,sans-serif;isolation:isolate;padding-bottom:36px;color-scheme:dark}
   .particle-lab header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 22px;border-bottom:1px solid #b9c6b42b;font-size:11px;letter-spacing:.08em;color:#d7c39f}
   .particle-lab header a{display:flex;align-items:center;min-height:44px}
   .pl-content{padding:32px 22px}.pl-kicker{font-size:10px;color:#d8ba8c;letter-spacing:.16em;line-height:1.6}
   .particle-lab h1{font-family:Georgia,serif;font-size:clamp(46px,10vw,82px);font-weight:400;line-height:1.04;margin:12px 0;letter-spacing:-.06em}.particle-lab h1 em{color:#efd09c}
   .pl-intro,.pl-note{font-size:14px;line-height:1.65;color:#b6c9c8;max-width:45ch}
   .pl-field{position:relative;overflow:hidden;margin:25px 0 15px;border:1px solid #b1c6bd44;border-radius:8px;background:radial-gradient(ellipse at center,#38545a77,transparent 67%),#101e2b;box-shadow:inset 0 0 60px #0b1422aa}
   .pl-field canvas{display:block;width:100%;height:clamp(250px,60vw,360px);position:relative;touch-action:none;cursor:crosshair}
   .pl-grid{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(#d1dbc99c .6px,transparent .8px);background-size:31px 31px;opacity:.2;mask-image:radial-gradient(ellipse,#000,transparent 85%)}
   .pl-caption,.pl-bottom{position:absolute;z-index:1;pointer-events:none;color:#b8c7c4;font-size:9px;letter-spacing:.15em;left:12px;top:12px}.pl-bottom{top:auto;bottom:12px}
   .pl-actions{display:flex;gap:9px}.pl-actions button,.pl-words button{min-height:44px;border:1px solid #b5c4bc55;border-radius:6px;padding:9px 13px;font-size:13px;color:#dce6da}
   .pl-actions button:first-child{background:#e4c391;color:#192e32;border-color:#e4c391;flex:1;font-weight:650}.pl-actions button:disabled{opacity:.5}
   .pl-word-label{margin-top:25px}.pl-words{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 24px}.pl-words button[aria-pressed=true]{background:#334b4e;border-color:#e4c391;color:#ffe0ab}.pl-note{font-size:12px}
   .particle-lab :is(button,a):focus-visible{outline:2px solid #e9c590!important;outline-offset:3px}
   @media(min-width:650px){.pl-content{padding:46px 45px}.particle-lab header{padding:18px 45px}}
  `}</style>
 </main>;
}
