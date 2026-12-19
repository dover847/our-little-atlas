"use client";
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from "react";
import {motion,useReducedMotion} from "motion/react";

const phrases=[
 {text:"a world between",x:3,y:6,size:"clamp(31px,7vw,104px)",angle:-8,duration:19,color:"#d7ba88",opacity:.31},
 {text:"善意",x:73,y:3,size:"clamp(38px,8vw,112px)",angle:6,duration:17,color:"#9dc9bb",opacity:.29},
 {text:"freedom",x:-5,y:25,size:"clamp(41px,9vw,128px)",angle:-13,duration:20,color:"#b0cfd0",opacity:.27},
 {text:"共同天空",x:65,y:27,size:"clamp(26px,6vw,86px)",angle:9,duration:23,color:"#cfb181",opacity:.24},
 {text:"closeness",x:70,y:48,size:"clamp(39px,8vw,118px)",angle:-7,duration:18,color:"#d7b99d",opacity:.28},
 {text:"记忆",x:2,y:53,size:"clamp(42px,9vw,115px)",angle:7,duration:22,color:"#abc8ba",opacity:.26},
 {text:"goodwill",x:6,y:76,size:"clamp(43px,9vw,126px)",angle:-8,duration:16,color:"#e0c291",opacity:.34},
 {text:"自由",x:78,y:72,size:"clamp(42px,9vw,122px)",angle:-6,duration:21,color:"#9dc9bb",opacity:.28},
 {text:"becoming",x:48,y:90,size:"clamp(37px,8vw,111px)",angle:4,duration:24,color:"#bfd0d3",opacity:.30},
 {text:"room for everything unwritten",x:4,y:95,size:"clamp(17px,3.8vw,48px)",angle:-4,duration:19,color:"#cfb181",opacity:.26},
];

type Ripple={id:number;x:number;y:number};
export function EntranceAtmosphere(){
 const [paused,setPaused]=useState(false);
 const [ripples,setRipples]=useState<Ripple[]>([]);
 const reduced=useReducedMotion();
 const moving=!paused&&!reduced;
 const layer=useRef<HTMLDivElement>(null);
 const frame=useRef(0),resetTimer=useRef<ReturnType<typeof setTimeout>|null>(null),nextRipple=useRef(0);
 const lastRipple=useRef<{x:number;y:number;at:number}|null>(null);
 const pointer=useRef<{x:number;y:number}|null>(null);
 function resetLetters(){
  if(frame.current){cancelAnimationFrame(frame.current);frame.current=0;}
  pointer.current=null;
  layer.current?.querySelectorAll<HTMLElement>(".entry-glyph-shard").forEach(el=>{
   el.style.removeProperty("--scatter-x");el.style.removeProperty("--scatter-y");el.style.removeProperty("--scatter-angle");el.style.removeProperty("--scatter-light");
  });
 }
 useEffect(()=>{
  if(!moving){resetLetters();setRipples([]);}
  return ()=>{if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;if(resetTimer.current)clearTimeout(resetTimer.current);};
 },[moving]);
 function scatter(x:number,y:number){
  if(!moving||!layer.current)return;
  if(resetTimer.current){clearTimeout(resetTimer.current);resetTimer.current=null;}
  pointer.current={x,y};
  if(frame.current)return;
  frame.current=requestAnimationFrame(()=>{
   frame.current=0;
   const p=pointer.current;if(!p||!layer.current)return;
   const radius=window.innerWidth<600?148:200;
   const results=Array.from(layer.current.querySelectorAll<HTMLElement>(".entry-glyph")).map(el=>{
    const box=el.getBoundingClientRect(),dx=box.left+box.width/2-p.x,dy=box.top+box.height/2-p.y;
    const distance=Math.hypot(dx,dy),force=Math.max(0,1-distance/radius);
    const angle=distance<2?Number(el.dataset.index||0)*2.39996:Math.atan2(dy,dx);
    return {el:el.firstElementChild as HTMLElement,dx:Math.cos(angle)*force*112,dy:Math.sin(angle)*force*95,turn:Math.sin(angle)*force*48,force};
   });
   for(const {el,dx,dy,turn,force} of results){
    if(!el)continue;
    el.style.setProperty("--scatter-x",dx.toFixed(1)+"px");el.style.setProperty("--scatter-y",dy.toFixed(1)+"px");
    el.style.setProperty("--scatter-angle",turn.toFixed(1)+"deg");el.style.setProperty("--scatter-light",(1+force*1.3).toFixed(2));
   }
  });
 }
 function ripple(x:number,y:number,force=false){
  if(!moving||!layer.current)return;
  const now=performance.now(),last=lastRipple.current;
  if(!force&&last&&(now-last.at<160||Math.hypot(x-last.x,y-last.y)<55))return;
  lastRipple.current={x,y,at:now};
  const box=layer.current.getBoundingClientRect(),id=++nextRipple.current;
  setRipples(old=>[...old.slice(-3),{id,x:x-box.left,y:y-box.top}]);
 }
 function down(e:ReactPointerEvent<HTMLDivElement>){scatter(e.clientX,e.clientY);ripple(e.clientX,e.clientY,true);}
 function move(e:ReactPointerEvent<HTMLDivElement>){scatter(e.clientX,e.clientY);if(e.pointerType!=="mouse"||e.buttons)ripple(e.clientX,e.clientY);}
 function release(){if(resetTimer.current)clearTimeout(resetTimer.current);resetTimer.current=setTimeout(resetLetters,320);}
 return <>
  <div ref={layer} className={"entry-atmosphere"+(moving?" entry-in-motion":"")} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}>
   <motion.div className="entry-light entry-light-gold" animate={moving?{x:[0,50,-24,0],y:[0,30,-20,0],scale:[1,1.15,.95,1]}:{x:0,y:0,scale:1}} transition={moving?{duration:28,ease:"easeInOut",repeat:Infinity}:{duration:0}}/>
   <motion.div className="entry-light entry-light-blue" animate={moving?{x:[0,-40,20,0],y:[0,35,-12,0],scale:[1,1.1,.95,1]}:{x:0,y:0,scale:1}} transition={moving?{duration:32,ease:"easeInOut",repeat:Infinity}:{duration:0}}/>
   {phrases.map((p,i)=><motion.span key={p.text} className="entry-floating-word" style={{left:p.x+"%",top:p.y+"%",fontSize:p.size,color:p.color,"--wave-height":(13+i%3*4)+"px"} as CSSProperties} initial={false} animate={moving?{x:[0,i%2===0?45:-40,i%2===0?-24:24,0],y:[0,-18,13,0],rotate:[p.angle,p.angle+7,p.angle-5,p.angle],opacity:[p.opacity+.12,p.opacity+.22,p.opacity+.08,p.opacity+.12]}:{x:0,y:0,rotate:p.angle,opacity:p.opacity+.12}} transition={moving?{duration:p.duration,repeat:Infinity,ease:"easeInOut",delay:-i*1.7}:{duration:0}}>
    {Array.from(p.text).map((letter,j)=><span key={j} className="entry-glyph" data-index={j} style={{"--wave-delay":(-j*.18-i*.65)+"s","--wave-duration":(3.4+i%4*.55)+"s"} as CSSProperties}><span className="entry-glyph-shard"><span className="entry-glyph-wave">{letter===" "?"\u00a0":letter}</span></span></span>)}
   </motion.span>)}
   <svg className="entry-ripples" viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#d3b98a" strokeWidth=".55" opacity=".19">{Array.from({length:8},(_,i)=><path key={i} d={`M-70 ${140+i*39} C100 ${40+i*39} 250 ${330+i*37} 420 ${180+i*39} S640 ${80+i*39} 710 ${240+i*39}`}/>)}</g></svg>
   {ripples.map(r=><span key={r.id} className="entry-touch-ripple" style={{left:r.x,top:r.y}} onAnimationEnd={()=>setRipples(old=>old.filter(v=>v.id!==r.id))}/>)}
  </div>
  <p className="entry-touch-hint">{moving?"Touch the words · 触碰文字":"A quiet entrance · 静谧入口"}</p>
  <button className="entry-motion-toggle" type="button" aria-pressed={paused||!!reduced} onClick={()=>setPaused(v=>!v)} disabled={!!reduced}>{reduced?"Reduced motion · 静态":paused?"Resume motion · 继续动画":"Pause motion · 暂停动画"}</button>
 </>;
}
