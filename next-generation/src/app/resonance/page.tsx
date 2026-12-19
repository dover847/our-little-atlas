import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import Resonance from "./resonance";
import "./resonance.css";
export const dynamic="force-dynamic";
export default async function ResonancePage(){
 const client=await createClient();
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user||!user.email_confirmed_at)redirect("/sign-in");
 const {data:member,error:membershipError}=await client.from("space_memberships").select("space_id,role").eq("user_id",user.id).limit(1).maybeSingle();
 if(membershipError||!member)redirect("/space");
 return <Resonance spaceId={String(member.space_id)} self={member.role==="owner"?"Danny":"Mia"}/>;
}
