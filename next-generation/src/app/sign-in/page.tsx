import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { SignInForm } from "./form";
import { EntranceAtmosphere } from "./entrance-atmosphere";
import "./entrance.css";
import { forgotPasswordUrl } from "@/lib/atlas-url";

export default function SignIn() {
  return (
    <main className="auth-page atlas-entrance">
      <EntranceAtmosphere/>
      <section className="auth-card">
        <p className="eyebrow">
          <LockKeyhole
            size={16}
            style={{ display: "inline", marginRight: 8 }}
          />
          OUR LITTLE ATLAS · 我们的小地图
        </p>
        <h1>
          A world of our own.
          <br />
          <em>Come in.</em>
        </h1>
        <p>
          A private world for two independent lives. Sign in with your own email and password.
        </p>
        <SignInForm />
        <Link href={forgotPasswordUrl} className="auth-back">Forgot password? · 忘记密码？</Link>
        <p className="entry-footnote">Private, by invitation only. · 仅限受邀成员。</p>
        <Link href="/activate" className="auth-back">Activate an emailed account invitation →</Link><br/>
        <Link href="/explore" className="auth-back">
          <ArrowLeft size={14} />
          Back to exploring
        </Link>
      </section>
    </main>
  );
}
