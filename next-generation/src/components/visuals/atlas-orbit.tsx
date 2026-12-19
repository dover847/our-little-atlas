"use client";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";

/** Opt-in scene: callers should dynamically import it with ssr:false. */
export default function AtlasOrbit() {
 const [angle,setAngle]=useState(0);
 return <div style={{color:"var(--at-ink, #ead8b9)"}}>
  <div style={{height:240,background:"var(--at-bottom, #162439)",borderRadius:16,overflow:"hidden"}}>
   <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,0,6],fov:46}} fallback={<p style={{padding:20}}>✧ Your shared universe</p>}>
    <ambientLight intensity={1.3}/>
    <directionalLight position={[3,4,4]} intensity={2}/>
    <group rotation={[0.5,angle,0.15]}>
     <mesh><sphereGeometry args={[0.82,32,24]}/><meshStandardMaterial color="#496c88" wireframe/></mesh>
     <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.4,0.016,8,72]}/><meshStandardMaterial color="#c7a570"/></mesh>
     <mesh position={[1.4,0,0]}><sphereGeometry args={[0.15,20,16]}/><meshStandardMaterial color="#d7aa7c"/></mesh>
     <mesh position={[-1.4,0,0]}><sphereGeometry args={[0.15,20,16]}/><meshStandardMaterial color="#a9c2d5"/></mesh>
    </group>
   </Canvas>
  </div>
  <label style={{display:"block",marginTop:12}}>Rotate the orbit · 旋转轨道
   <input style={{display:"block",width:"100%"}} type="range" min={0} max={6.283} step={0.05} value={angle} onChange={e=>setAngle(Number(e.target.value))}/>
  </label>
 </div>;
}
