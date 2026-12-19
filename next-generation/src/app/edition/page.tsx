import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Edition } from "./edition";
import "./edition.css";

export const dynamic = "force-dynamic";
export default async function EditionPage() {
  const client = await createClient();
  const {data:{user},error:authError}=await client.auth.getUser();
  if(authError||!user||!user.email_confirmed_at)redirect("/sign-in");
  const {data:member,error}=await client.from("space_memberships").select("space_id").eq("user_id",user.id).limit(1).maybeSingle();
  if(error||!member)redirect("/space");
  const {data:entries}=await client.from("writing_entries").select("id,title,kind,updated_at").eq("space_id",member.space_id).eq("visibility","shared").order("updated_at",{ascending:false}).limit(1);
  const recent=entries?.[0];
  return <Edition spaceId={String(member.space_id)} recentTitle={recent?.title?.trim()||null} recentDate={recent?.updated_at||null}/>;
}
