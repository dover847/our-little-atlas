import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import LivingInk from "./living-ink";
import "./ink.css";
export const dynamic="force-dynamic";
export default async function InkPage(){
 const client=await createClient();
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user||!user.email_confirmed_at)redirect("/sign-in");
 const {data:member,error:memberError}=await client.from("space_memberships").select("space_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(memberError||!member)redirect("/space");
 const {data:entries,error:writingError}=await client.from("writing_entries").select("id,title,body,kind,updated_at").eq("space_id",member.space_id).eq("visibility","shared").order("updated_at",{ascending:false}).limit(100);
 return <LivingInk entries={(entries||[]).map(e=>({id:String(e.id),title:e.title||"Untitled page",body:e.body||"",kind:e.kind||"Writing",at:e.updated_at}))} unavailable={!!writingError}/>;
}
