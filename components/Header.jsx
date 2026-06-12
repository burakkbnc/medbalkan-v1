"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HeartPulse, UserRound, Stethoscope } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function Header() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");

  useEffect(() => {
    async function loadUser() {
      const { data } = await supabase.auth.getUser();
      const currentUser = data?.user || null;
      setUser(currentUser);
      setRole(currentUser?.user_metadata?.role || "");
    }

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      setRole(currentUser?.user_metadata?.role || "");
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setRole("");
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-white">
            <HeartPulse size={22} />
          </div>
          <div>
            <div className="font-black tracking-tight">MedBalkan</div>
            <div className="text-xs text-slate-500">Healthcare search network</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-slate-600 md:flex">
          <Link href="/">Find doctors</Link>
          <Link href="/admin">Clinic dashboard</Link>
          {user && role === "doctor" && <Link href="/doctor-dashboard">Doctor dashboard</Link>}
          {user && role !== "doctor" && <Link href="/account">My account</Link>}
        </nav>

        {user ? (
          <div className="flex items-center gap-3">
            {role === "doctor" ? (
              <Link href="/doctor-dashboard" className="hidden items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700 md:flex">
                <Stethoscope size={16} /> Doctor
              </Link>
            ) : (
              <Link href="/account" className="hidden items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 md:flex">
                <UserRound size={16} /> Account
              </Link>
            )}
            <button onClick={logout} className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white">
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700">
              Login
            </Link>
            <Link href="/register" className="hidden rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white md:inline-block">
              Register
            </Link>
            <Link href="/register-doctor" className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">
              For doctors
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
