import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { atlasOrigin,forgotPasswordUrl } from "@/lib/atlas-url";
import { ForgotPasswordForm } from "./form";
export const dynamic="force-dynamic";
export const metadata={title:"Forgot password · Our Little Atlas",robots:{index:false,follow:false}};
export default async function ForgotPassword(){
 const host=(await headers()).get("host");
 if(process.env.NODE_ENV==="production"&&host!==new URL(atlasOrigin).host)redirect(forgotPasswordUrl);
 return <main className="auth-page"><section className="auth-card"><p className="eyebrow">OUR LITTLE ATLAS · ACCOUNT RECOVERY</p><h1>Forgot your password?<br/><em>A new key awaits.</em></h1><p>Enter your own Atlas email. Open the reset link in your email and choose a new password. Your memories and your companion’s account stay unchanged.</p><p>输入你的邮箱，打开邮件里的链接，即可设置新密码。</p><ForgotPasswordForm/><Link href="/sign-in" className="auth-back">Back to sign in →</Link></section></main>;
}
