import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
const gestures=new Set(["wave","warmth","spark","stillness"]);
const reply=(data:Record<string,unknown>,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
async function context(){
 const client=await createClient();
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user||!user.email_confirmed_at)return null;
 const {data:member,error:membershipError}=await client.from("space_memberships").select("space_id").eq("user_id",user.id).limit(1).maybeSingle();
 if(membershipError||!member)return null;
 return {client,user,spaceId:String(member.space_id)};
}
export async function GET(){
 const auth=await context();if(!auth)return reply({error:"Sign in to Atlas."},401);
 const {data,error}=await auth.client.from("atlas_resonance").select("event_id,sender_id,gesture,sent_at").eq("space_id",auth.spaceId);
 if(error)return reply({error:"Resonance is temporarily unavailable."},503);
 const signals=(data||[]).map(x=>({id:x.event_id,mine:x.sender_id===auth.user.id,gesture:x.gesture,at:x.sent_at}));
 return reply({signals});
}
export async function POST(request:NextRequest){
 if(request.headers.get("origin")!==request.nextUrl.origin)return reply({error:"Not allowed."},403);
 const auth=await context();if(!auth)return reply({error:"Sign in to Atlas."},401);
 let gesture:unknown;try{const raw=await request.text();if(raw.length>256)return reply({error:"Invalid gesture."},400);gesture=JSON.parse(raw).gesture}catch{return reply({error:"Invalid gesture."},400)}
 if(typeof gesture!=="string"||!gestures.has(gesture))return reply({error:"Invalid gesture."},400);
 const {data,error}=await auth.client.from("atlas_resonance").upsert({space_id:auth.spaceId,sender_id:auth.user.id,gesture},{onConflict:"space_id,sender_id"}).select("event_id,gesture,sent_at").single();
 if(error)return reply({error:error.code==="P0001"?"Let the wave settle for a moment.":"Could not send your gesture."},error.code==="P0001"?429:503);
 return reply({signal:{id:data.event_id,mine:true,gesture:data.gesture,at:data.sent_at}});
}
