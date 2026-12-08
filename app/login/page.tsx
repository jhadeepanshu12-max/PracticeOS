"use client";

import { FormEvent, useState } from "react";

import Link from "next/link";
import { Landmark, ShieldCheck, Eye, EyeOff, ArrowRight, LoaderCircle } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="login-screen">
    <div className="login-decoration login-decoration-one"/>
    <div className="login-decoration login-decoration-two"/>
    <section className="login-card">
      <Link href="/login" className="login-brand"><span className="brand-mark"><Landmark size={22}/></span><span><b>Practice<span>OS</span></b><small>FIRM MANAGEMENT</small></span></Link>
      <div className="login-welcome"><span className="login-kicker"><ShieldCheck size={14}/> SECURE WORKSPACE</span><h1>Welcome back.</h1><p>Sign in to manage your practice, team and client work.</p></div>
      <form onSubmit={submit} className="login-form">
        <label>Email address<input className="field-input" type="email" autoComplete="username" placeholder="you@yourfirm.com" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
        <label>Password<span className="password-field"><input className="field-input" type={showPassword?"text":"password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>
        {error && <p className="login-error" role="alert">{error}</p>}
        <button className="button button-primary login-submit" disabled={loading}>{loading?<><LoaderCircle className="spin" size={17}/> Signing in...</>:<>Sign in to PracticeOS <ArrowRight size={17}/></>}</button>
      </form>
      <div className="login-security"><ShieldCheck size={15}/><span>Your session is encrypted and protected.</span></div>
      <p className="login-foot">Need an account? Ask your firm Partner to invite you.</p>
    </section>
    <p className="login-copyright">© {new Date().getFullYear()} PracticeOS · Built for modern CA practices</p>
  </main>;
}
