"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, LockKeyhole, HeartPulse, AlertCircle, UserRound } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function register(event) {
    event.preventDefault();
    setError("");
    setStatus("Creating account...");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: "patient",
        },
      },
    });

    if (error) {
      setStatus("");
      setError(error.message);
      return;
    }

    setStatus("Account created. Check your email if confirmation is enabled, or login directly.");
  }

  return (
    <main>
      <Header />
      <section className="mx-auto grid min-h-[70vh] max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            <HeartPulse size={16} /> Patient registration
          </div>
          <h1 className="text-5xl font-black tracking-tight text-slate-950">
            Create your MedBalkan patient account.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Patient accounts will be used for appointment requests, verified reviews and future healthcare records.
          </p>
        </div>

        <div className="card p-6 shadow-xl shadow-slate-100">
          <h2 className="text-2xl font-black">Register</h2>
          <p className="mt-1 text-sm text-slate-500">Start with a simple patient account.</p>

          <form onSubmit={register} className="mt-6 grid gap-4">
            <label>
              <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Full name</span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <UserRound size={17} className="text-slate-400" />
                <input className="w-full bg-transparent outline-none" placeholder="Full name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
              </div>
            </label>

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
                <input className="w-full bg-transparent outline-none" type="password" placeholder="Minimum 6 characters" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </div>
            </label>

            {error && <div className="flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700"><AlertCircle size={17} /> {error}</div>}
            {status && <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{status}</div>}

            <button className="btn-dark w-full" type="submit">Create patient account</button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account? <Link href="/login" className="font-black text-slate-950">Login</Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
