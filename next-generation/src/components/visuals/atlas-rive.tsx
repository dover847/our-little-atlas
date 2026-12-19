"use client";
import { useRive } from "@rive-app/react-canvas";
import { useReducedMotion } from "motion/react";

type Props={src:string;stateMachines?:string|string[];label:string};
function RivePlayer({src,stateMachines,label}:Props){
 const reduce=useReducedMotion();
 const { RiveComponent }=useRive({src,stateMachines,autoplay:!reduce});
 return <div role="img" aria-label={label} style={{width:"100%",height:"100%",minHeight:100}}>
  <RiveComponent style={{width:"100%",height:"100%"}}/>
 </div>;
}
/** Mount only with a reviewed, locally hosted animation asset. */
export default function AtlasRive(props:Props){
 if(!/^\/animations\/[a-zA-Z0-9_-]+\.riv$/.test(props.src))return <span>{props.label}</span>;
 return <RivePlayer {...props}/>;
}
