"use server";
import { createClient } from "@/lib/supabase/server";
import { recoveryUrl } from "@/lib/atlas-url";
export type RecoveryRequestResult={message:string;error:string};
export async function requestPasswordReset(_previous:RecoveryRequestResult,form:FormData):Promise<RecoveryRequestResult>{
 const email=String(form.get("email")||"").trim().toLowerCase();
 if(email.length>254||!/^\S+@\S+\.\S+$/.test(email))return {message:"",error:"Enter a valid email address."};
 const generic="If this email belongs to an Atlas account, a reset email will arrive shortly. Check your spam folder too.";
 try{
  const client=await createClient();
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:process.env.NODE_ENV==="production"?recoveryUrl:"http://127.0.0.1:3100/recover"});
  if(error&&error.status&&error.status>=500)return {message:"",error:"Email recovery is temporarily unavailable. Please try again later."};
  // Do not disclose whether an account exists or reveal Auth provider internals.
  return {message:generic,error:""};
 }catch{return {message:"",error:"Email recovery is temporarily unavailable. Please try again later."}}
}
