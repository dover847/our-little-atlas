"use client";
import { useActionState,useEffect,useState } from "react";
import Link from "next/link";
import { completeRecovery } from "./actions";
export function RecoverForm(){
 const [credential,setCredential]=useState<{code:string;tokenHash:string}|null>(null);
 const [visible,setVisible]=useState(false);
 const [state,action,pending]=useActionState(completeRecovery,{error:""});
 useEffect(()=>{
  const query=new URLSearchParams(window.location.search),fragment=new URLSearchParams(window.location.hash.slice(1));
  const code=query.get("code")||"",hash=query.get("token_hash")||fragment.get("token_hash")||"";
  const type=query.get("type")||fragment.get("type")||"";
  setCredential({code:code&&!hash?code:"",tokenHash:hash&&!code&&type==="recovery"?hash:""});
  if(window.location.search||window.location.hash)window.history.replaceState(null,"",window.location.pathname);
 },[]);
 if(!credential)return <p role="status">Checking your recovery link…</p>;
 if(!credential.code&&!credential.tokenHash)return <><p role="alert" className="auth-error">This link is incomplete or expired. Request a new reset email.</p><Link href="/forgot-password" className="auth-back">Send a new reset email →</Link></>;
 return <form className="studio-form" action={action}>
 <input type="hidden" name="code" value={credential.code}/><input type="hidden" name="tokenHash" value={credential.tokenHash}/>
 <label htmlFor="recover-password">New password · 新密码</label><input id="recover-password" name="password" type={visible?"text":"password"} autoComplete="new-password" minLength={12} maxLength={128} required/>
 <label htmlFor="recover-confirm">Confirm password · 确认密码</label><input id="recover-confirm" name="confirmation" type={visible?"text":"password"} autoComplete="new-password" minLength={12} maxLength={128} required/>
 <label className="field-help" style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" style={{width:"18px",height:"18px",minHeight:0,margin:0}} checked={visible} onChange={e=>setVisible(e.target.checked)}/> Show password</label>
 {state.error&&<p role="alert" className="auth-error">{state.error}</p>}
 <button className="button-dark" type="submit" disabled={pending}>{pending?"Saving…":"Save password & enter Atlas · 保存并进入"}</button>
 <Link className="auth-back" href="/forgot-password">Need a new link?</Link></form>;
}
