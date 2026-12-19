import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import MemoryGravity from "./memory-gravity";
export const dynamic="force-dynamic";
export default async function MemoryLab(){
 const client=await createClient();
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user||!user.email_confirmed_at)redirect("/sign-in");
 const {data:member,error:memberError}=await client.from("space_memberships").select("space_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(memberError||!member)redirect("/space");
 const {data:writing,error:writingError}=await client.from("writing_entries").select("id,title,body,updated_at").eq("space_id",member.space_id).eq("visibility","shared").order("updated_at",{ascending:false}).limit(100);
 return <MemoryGravity writing={(writing||[]).map(w=>({id:"w-"+w.id,title:w.title||"Untitled page",body:w.body||"",at:w.updated_at,kind:"Shared writing"}))} writingUnavailable={!!writingError}/>;
}
