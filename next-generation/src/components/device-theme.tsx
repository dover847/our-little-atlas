"use client";
import {useEffect,useState} from "react";
import {motion,useReducedMotion} from "motion/react";

const choices=[
 {id:"shared",name:"Shared atmosphere",zh:"共享氛围",description:"Follow your shared colors",colors:["#fffaf6","#f5dbe2","#c99477"]},
 {id:"honey",name:"Honey & linen",zh:"蜂蜜与亚麻",description:"Golden amber and warm linen",colors:["#e8c99a","#fff1d6","#945117"]},
 {id:"terracotta",name:"Terracotta sunset",zh:"陶土晚霞",description:"Clay, peach and copper",colors:["#e6a991","#f9dac5","#943d30"]},
 {id:"rosewood",name:"Rosewood",zh:"玫瑰木",description:"Muted rose and warm plum",colors:["#d7a8ad","#f2d7d5","#8a4058"]},
 {id:"ember",name:"Candlelight",zh:"烛光",description:"Dark cocoa and glowing amber",colors:["#251b19","#432d25","#e9ad74"]},
 {id:"midnight",name:"Midnight garden",zh:"午夜花园",description:"Deep evergreen and soft gold",colors:["#182923","#304039","#e1c08a"]},
 {id:"starlight",name:"Starlight",zh:"星光",description:"Deep navy, moonlight and soft gold",colors:["#111a2c","#273952","#e9c58a"]},
 {id:"deepsea",name:"Deep sea",zh:"深海",description:"Dark ocean blue and muted turquoise",colors:["#0d222b","#244551","#8ed2cc"]},
 {id:"pine",name:"Pine forest",zh:"松林",description:"Deep woodland green and pale gold",colors:["#14231c","#31483a","#eddaa6"]},
 {id:"indigo",name:"Indigo night",zh:"靛蓝之夜",description:"Blue-violet shadows and lavender",colors:["#191a30","#383951","#c0b4ed"]},
] as const;
type Theme=typeof choices[number]["id"];
const key="atlas-device-appearance-v1";
const event="atlas-device-appearance";
function getTheme():Theme{
 try{const value=localStorage.getItem(key);return choices.some(p=>p.id===value)?value as Theme:"shared";}catch{return "shared";}
}
function applyTheme(theme:Theme){
 const root=document.documentElement;
 if(theme==="shared")delete root.dataset.atlasDeviceTheme;
 else root.dataset.atlasDeviceTheme=theme;
}
export function DeviceThemeSync(){
 useEffect(()=>{
  function sync(){applyTheme(getTheme());}
  sync();window.addEventListener("storage",sync);window.addEventListener(event,sync);
  return()=>{window.removeEventListener("storage",sync);window.removeEventListener(event,sync);};
 },[]);
 return null;
}
export function DeviceThemePicker(){
 const [theme,setTheme]=useState<Theme>("shared");
 const reducedMotion=useReducedMotion();
 const [message,setMessage]=useState("");
 useEffect(()=>{const sync=()=>setTheme(getTheme());sync();window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);},[]);
 function choose(next:Theme){
  setTheme(next);applyTheme(next);
  try{localStorage.setItem(key,next);setMessage("Saved on this device · 已保存在此设备");window.dispatchEvent(new Event(event));}
  catch{setMessage("Applied for this visit; device storage is unavailable.");}
 }
 return <section className="app-option-section atlas-device-picker">
  <div className="app-option-title"><div><h2>Whole-app appearance</h2><p>全局主题 · Personal to this device. Changes immediately.</p></div></div>
  <div className="atlas-device-grid" role="group" aria-label="Whole-app appearance">
   {choices.map(p=><motion.button key={p.id} type="button" whileTap={reducedMotion?undefined:{scale:0.98}} transition={{duration:0.15}} className="atlas-device-choice" aria-pressed={theme===p.id} onClick={()=>choose(p.id)}>
    <span className="atlas-device-swatch" aria-hidden="true" style={{background:p.colors[0]}}><i style={{background:p.colors[1]}}/><i style={{background:p.colors[2]}}/></span>
    <strong>{p.name}</strong><small>{p.zh} · {p.description}</small>
    {theme===p.id&&<span className="atlas-device-selected">✓ Selected</span>}
   </motion.button>)}
  </div><p className="atlas-device-help">Your shared photographs, memories and shared atmosphere stay unchanged. Pick Shared atmosphere to follow the colors you both save.</p>
  {message&&<p className="atlas-device-help" role="status">{message}</p>}
 </section>;
}
