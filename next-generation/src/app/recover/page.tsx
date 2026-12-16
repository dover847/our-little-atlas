import Link from "next/link";
import { RecoverForm } from "./form";
export const dynamic="force-dynamic";
export const metadata={title:"Choose a new password · Our Little Atlas",robots:{index:false,follow:false},referrer:"no-referrer" as const};
export default function RecoverPage(){return <main className="auth-page"><section className="auth-card"><p className="eyebrow">OUR LITTLE ATLAS · ACCOUNT RECOVERY</p><h1>A new key.<br/><em>The same little world.</em></h1><p>Choose a password of at least 12 characters. Your shared space remains unchanged.</p><RecoverForm/><Link href="/sign-in" className="auth-back">Back to sign in →</Link></section></main>}
