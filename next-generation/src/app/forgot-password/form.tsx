"use client";
import { useActionState } from "react";
import { requestPasswordReset } from "./actions";
export function ForgotPasswordForm(){
 const [state,action,pending]=useActionState(requestPasswordReset,{message:"",error:""});
 return <form className="studio-form" action={action}><label htmlFor="recovery-email">Your Atlas email · 邮箱</label><input id="recovery-email" name="email" type="email" autoComplete="email" maxLength={254} required/>
 <button className="button-dark" type="submit" disabled={pending}>{pending?"Sending…":"Email me a reset link · 发送重置链接"}</button>
 {state.message&&<p className="field-help" role="status">{state.message}</p>}{state.error&&<p className="auth-error" role="alert">{state.error}</p>}</form>;
}
