"use client";
import {useState} from "react";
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
export function EntranceAtmosphere(){
 const [paused,setPaused]=useState(false);
 const reduced=useReducedMotion();
 const moving=!paused&&!reduced;
 return <>
  <div className="entry-atmosphere" aria-hidden="true">
   <motion.div className="entry-light entry-light-gold" animate={moving?{x:[0,50,-24,0],y:[0,30,-20,0],scale:[1,1.15,.95,1]}:{x:0,y:0,scale:1}} transition={moving?{duration:28,ease:"easeInOut",repeat:Infinity}:{duration:0}}/>
   <motion.div className="entry-light entry-light-blue" animate={moving?{x:[0,-40,20,0],y:[0,35,-12,0],scale:[1,1.1,.95,1]}:{x:0,y:0,scale:1}} transition={moving?{duration:32,ease:"easeInOut",repeat:Infinity}:{duration:0}}/>
   {phrases.map((p,i)=><motion.span key={p.text} className="entry-floating-word" style={{left:p.x+"%",top:p.y+"%",fontSize:p.size,color:p.color}} initial={false} animate={moving?{x:[0,i%2===0?38:-34,i%2===0?-18:20,0],y:[0,-24,17,0],rotate:[p.angle,p.angle+9,p.angle-6,p.angle],opacity:[p.opacity,p.opacity+.09,p.opacity-.05,p.opacity]}:{x:0,y:0,rotate:p.angle,opacity:p.opacity}} transition={moving?{duration:p.duration,repeat:Infinity,ease:"easeInOut",delay:-i*1.7}:{duration:0}}>{p.text}</motion.span>)}
   <svg className="entry-ripples" viewBox="0 0 600 900" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#d3b98a" strokeWidth=".55" opacity=".19">{Array.from({length:8},(_,i)=><path key={i} d={`M-70 ${140+i*39} C100 ${40+i*39} 250 ${330+i*37} 420 ${180+i*39} S640 ${80+i*39} 710 ${240+i*39}`}/>)}</g></svg>
  </div>
  <button className="entry-motion-toggle" type="button" aria-pressed={paused||!!reduced} onClick={()=>setPaused(v=>!v)} disabled={!!reduced}>{reduced?"Reduced motion · 静态":paused?"Resume motion · 继续动画":"Pause motion · 暂停动画"}</button>
 </>;
}
