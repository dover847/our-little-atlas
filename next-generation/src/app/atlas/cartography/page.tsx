import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Compass, Heart, Map, Orbit, Feather, Palette } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SharedThemeSync } from "@/components/shared-theme-sync";
import { PresencePulse } from "@/components/presence-pulse";
import { Cartography } from "./cartography";
import NeuralGarden from "../../garden-lab/neural-garden";
import "../../garden-lab/garden.css";
import "../modern-atlas.css";
import "./cartography.css";
export const dynamic="force-dynamic";
export default async function CartographyPage({searchParams}:{searchParams:Promise<{item?:string;view?:string}>}){
 const {item,view}=await searchParams;
 const client=await createClient();
 const {data:{user}}=await client.auth.getUser();
 if(!user||!user.email_confirmed_at)redirect("/sign-in");
 const {data:member,error}=await client.from("space_memberships").select("space_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(error||!member)redirect("/space");
 if(!item&&view!=="classic")return <><SharedThemeSync/><PresencePulse spaceId={member.space_id as string} quiet/><NeuralGarden official/></>;
 return <div className="atlas-modern-app"><SharedThemeSync/><PresencePulse spaceId={member.space_id as string} quiet/>
 <header className="atlas-modern-header"><Link href="/home" className="atlas-modern-back" aria-label="Home"><ArrowLeft size={19}/></Link><div className="atlas-modern-brand"><strong>Our Little Atlas ✧</strong><small>THE CARTOGRAPHY OF US</small></div><div className="atlas-modern-header-tools"><Link href="/appearance" aria-label="Appearance"><Palette size={19}/></Link></div></header>
 <div className="atlas-modern-hero"><div className="atlas-modern-overline"><Heart size={14}/> A LIVING MAP</div><h1>The Cartography of Us</h1><p>Two independent perspectives, one shared space.</p></div>
 <main className="atlas-modern-main"><Link href="/atlas/cartography" className="auth-back" style={{margin:"0 0 12px"}}>← Neural Garden · 心灵花园</Link><Cartography key={typeof item==='string'?item:'map'} initialItemId={typeof item==='string'?item:undefined}/></main>
 <nav className="atlas-modern-bottom" aria-label="App navigation"><Link href="/home"><Map size={19}/>Home</Link><Link href="/wheel"><Orbit size={19}/>Wheel</Link><Link className="selected" href="/atlas"><Compass size={19}/>Atlas</Link><Link href="/atlas/writing"><Feather size={19}/>Writing</Link><Link href="/appearance"><Palette size={19}/>Settings</Link></nav></div>;
}
