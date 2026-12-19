"use client";
import {Canvas} from "@react-three/fiber";
import {useState} from "react";

export default function MemoryOrbit({ids,selected,onSelect}:{ids:string[];selected:string;onSelect:(id:string)=>void}){
 const [angle,setAngle]=useState(0);
 return <div className="uni-three">
  <div className="uni-three-canvas"><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,0,8],fov:47}} fallback={<p>3D is unavailable here. Use the star index below.</p>}>
   <ambientLight intensity={1.5}/><pointLight position={[4,4,5]} intensity={18}/>
   <group rotation={[.3,angle,.12]}>
    {[1.25,2.05,2.7].map(r=><mesh key={r} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,.009,6,100]}/><meshBasicMaterial color="#8babae" transparent opacity={.25}/></mesh>)}
    {ids.map((id,i)=>{const a=i*2.39996,r=1.1+(i%4)*.43;return <mesh key={id} position={[Math.cos(a)*r,Math.sin(a*1.7)*.9,Math.sin(a)*r]} onClick={e=>{e.stopPropagation();onSelect(id)}}><sphereGeometry args={[selected===id?.19:.12,20,16]}/><meshStandardMaterial color={selected===id?"#f3d69f":"#96c8d1"} emissive={selected===id?"#cf995b":"#377385"} emissiveIntensity={selected===id?1.7:.7}/></mesh>})}
   </group>
  </Canvas></div>
  <label>Rotate the memory field · 旋转记忆星域<input type="range" min={0} max={6.283} step={.05} value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
 </div>;
}
