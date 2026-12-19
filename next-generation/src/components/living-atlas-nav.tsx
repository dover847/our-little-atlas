"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {Map,Leaf,Images,CloudSun,Feather} from "lucide-react";
import "./living-atlas-nav.css";

const destinations:{href:string;label:string;zh:string;Icon:typeof Map;aliases:string[]}[]=[
 {href:"/home",label:"Home",zh:"首页",Icon:Map,aliases:[]},
 {href:"/atlas/cartography",label:"Garden",zh:"花园",Icon:Leaf,aliases:["/garden-lab"]},
 {href:"/memory-lab",label:"Memories",zh:"记忆",Icon:Images,aliases:[]},
 {href:"/aurora-lab",label:"Weather",zh:"天气",Icon:CloudSun,aliases:[]},
 {href:"/ink-lab",label:"Writing",zh:"书写",Icon:Feather,aliases:["/atlas/writing"]},
];
export function LivingAtlasNav({zh=false}:{zh?:boolean}={}){
 const pathname=usePathname();
 return <nav className="living-atlas-nav" aria-label={zh?"动态地图导航":"Living Atlas navigation"}>
 {destinations.map(({href,label,zh:cn,Icon,aliases})=>{const active=pathname===href||aliases.includes(pathname);return <Link key={href} href={href} aria-current={active?"page":undefined}><Icon size={17} strokeWidth={1.65}/><span>{zh?cn:label}</span></Link>})}
 </nav>;
}
