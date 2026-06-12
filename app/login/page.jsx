"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, LockKeyhole, HeartPulse, AlertCircle } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function login(event) {
    event.preventDefault();
    setError("");
    setStatus("Signing in...");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setStatus("");
      setError(error.message);
      return;
    }

    setStatus("Login successful. Redirecting...");

const { data } = await supabase.auth.getUser();
const role = data?.user?.user_metadata?.role;

if (role === "doctor") {
  window.location.href = "/doctor-dashboard";
} else {
  window.location.href = "/account";
}
  }

  return (
    <main>
      <Header />
      <section className="mx-auto grid min-h-[70vh] max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            <HeartPulse size={16} /> Patient access
          </div>
          <h1 className="text-5xl font-black tracking-tight text-slate-950">
            Login to manage your appointments.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Patients can use their account to request appointments, track booking status and manage healthcare searches across the Balkans.
          </p>
        </div>

        <div className="card p-6 shadow-xl shadow-slate-100">
          <h2 className="text-2xl font-black">Login</h2>
          <p className="mt-1 text-sm text-slate-500">Access your MedBalkan patient account.</p>

          <form onSubmit={login} className="mt-6 grid gap-4">
            <label>
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Email</span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <Mail size={17} className="text-slate-400" />
                <input className="w-full bg-transparent outline-none" type="email" placeholder="name@email.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
            </label>

            <label>
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Password</span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <LockKeyhole size={17} className="text-slate-400" />
                <input className="w-full bg-transparent outline-none" type="password" placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </div>
            </label>

            {error && <div className="flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700"><AlertCircle size={17} /> {error}</div>}
            {status && <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{status}</div>}

            <button className="btn-dark w-full" type="submit">Login</button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            No account yet? <Link href="/register" className="font-black text-slate-950">Create patient account</Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
