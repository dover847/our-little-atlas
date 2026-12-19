"use client";
import {Canvas} from "@react-three/fiber";
import {Component,type ReactNode} from "react";
type Gate={id:string;color:string};
class SceneBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<p className="po-webgl-note">3D graphics unavailable. Switch to the lightweight view.</p>:this.props.children}
}
export default function PortalScene({gates,angle,active,spinning}:{gates:Gate[];angle:number;active:string;spinning:boolean}){
 return <SceneBoundary><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,1.05,7.7],fov:47}} fallback={<p className="po-webgl-note">3D graphics unavailable. Switch to the lightweight view.</p>} aria-hidden="true">
  <ambientLight intensity={1.4}/><pointLight position={[1,3,4]} intensity={28} color="#f3d3a3"/>
  <group rotation={[.08,angle*Math.PI/180,0]}>
   {[1.4,2.25,2.6].map(r=><mesh key={r} rotation={[Math.PI/2,0,0]} position={[0,-.84,0]}><torusGeometry args={[r,.012,8,100]}/><meshBasicMaterial color="#9bb7c0" transparent opacity={.26}/></mesh>)}
   {gates.map((gate,i)=>{const a=i*Math.PI*2/gates.length,r=2.12,lit=active===gate.id;return <group key={gate.id} position={[Math.sin(a)*r,0,Math.cos(a)*r]} rotation={[0,a,0]}>
    <mesh><torusGeometry args={[.65,.055,12,64]}/><meshStandardMaterial color={gate.color} emissive={gate.color} emissiveIntensity={lit?2.6:1.1}/></mesh>
    <mesh><torusGeometry args={[.77,.012,8,64]}/><meshBasicMaterial color={gate.color} transparent opacity={lit?.86:.37}/></mesh>
    <mesh position={[0,0,-.035]}><circleGeometry args={[.6,48]}/><meshBasicMaterial color={gate.color} transparent opacity={lit?.25:.055} depthWrite={false}/></mesh>
    <mesh position={[0,0,.02]} rotation={[0,0,.7854]}><octahedronGeometry args={[lit?.19:.11]}/><meshStandardMaterial color={gate.color} emissive={gate.color} emissiveIntensity={lit?2:1}/></mesh>
    {Array.from({length:12},(_,j)=>{const b=j*Math.PI/6;return <mesh key={j} position={[Math.cos(b)*.85,Math.sin(b)*.85,0]}><sphereGeometry args={[j%3===0?.024:.012,8,8]}/><meshBasicMaterial color={gate.color} transparent opacity={lit?1:.45}/></mesh>})}
   </group>})}
   <mesh rotation={[.3,.4,angle*Math.PI/360]}><icosahedronGeometry args={[.54,1]}/><meshStandardMaterial color="#d9c19a" emissive="#a17b4e" emissiveIntensity={spinning?1.7:.6} wireframe/></mesh>
   <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.88,.013,8,80]}/><meshBasicMaterial color="#b9d9d4" transparent opacity={.5}/></mesh>
  </group>
 </Canvas></SceneBoundary>
}
