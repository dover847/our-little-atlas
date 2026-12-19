import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import NeuralGarden from "./neural-garden";
import "./garden.css";
export const dynamic="force-dynamic";
export default async function GardenPage(){
 const client=await createClient();
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user||!user.email_confirmed_at)redirect("/sign-in");
 const {data:member,error:memberError}=await client.from("space_memberships").select("space_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(memberError||!member)redirect("/space");
 return <NeuralGarden/>;
}
