"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export type RecoveryResult={error:string};
export async function completeRecovery(_previous:RecoveryResult,form:FormData):Promise<RecoveryResult>{
 const password=String(form.get("password")||"");
 if(password.length<12||password.length>128)return {error:"Choose a password between 12 and 128 characters."};
 if(password!==String(form.get("confirmation")||""))return {error:"The passwords do not match."};
 const code=String(form.get("code")||""),hash=String(form.get("tokenHash")||"");
 const invalid={error:"This recovery link is invalid, expired or already used. Request a new one and open it in the same browser."};
 if((!code&&!hash)||(code&&hash)||code.length>512||hash.length>512)return invalid;
 try{
  const client=await createClient();
  // The Supabase provider must verify the emailed recovery credential before a password can change.
  // A pre-existing signed-in session alone is never sufficient for this action.
  const result=hash?await client.auth.verifyOtp({token_hash:hash,type:"recovery"}):await client.auth.exchangeCodeForSession(code);
  if(result.error||!result.data.session||!result.data.user)return invalid;
  const {data:{user},error:identityError}=await client.auth.getUser();
  if(identityError||!user?.email_confirmed_at||user.id!==result.data.user.id)return invalid;
  const {error}=await client.auth.updateUser({password});
  if(error)return {error:"Your new password could not be saved. Request a fresh reset email and try a different password."};
 }catch{return {error:"Password recovery could not be completed. Request a new link."}}
 redirect("/home");
}
