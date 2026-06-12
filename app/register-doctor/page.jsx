"use client";
function Field({ icon: Icon, label, children }) {
  return (
    <label>
      <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">
        {label}
      </span>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
        <Icon size={17} className="text-slate-400" />
        {children}
      </div>
    </label>
  );
}
import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  HeartPulse,
  LockKeyhole,
  Mail,
  MapPin,
  Stethoscope,
  UserRound,
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

export default function RegisterDoctorPage() {
  const [fullName, setFullName] = useState("");
  const [specialty, setSpecialty] = useState("General Surgery");
  const [city, setCity] = useState("Tirana");
  const [country, setCountry] = useState("Albania");
  const [clinic, setClinic] = useState("Balkan Medical Center");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function registerDoctor(event) {
    event.preventDefault();
    setError("");
    setStatus("Creating doctor account...");

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: "doctor",
        },
      },
    });

    if (authError) {
      setStatus("");
      setError(authError.message);
      return;
    }

    const userId = data?.user?.id;

    if (!userId) {
      setStatus("Account created. Please check email confirmation, then login and create profile.");
      return;
    }

    const { error: doctorError } = await supabase.from("doctors").insert({
      user_id: userId,
      name: fullName,
      title: specialty,
      bio: `${fullName} is a verified MedBalkan healthcare professional.`,
      languages: ["EN"],
      consultation_price: 50,
      is_verified: true,
      is_sponsored: false,
      rating: 0,
      review_count: 0,
      city,
      country,
      clinic_name: clinic,
    });

    if (doctorError) {
      setStatus("");
      setError(doctorError.message);
      return;
    }

    setStatus("Doctor account and profile created. You can now login.");
  }

  return (
    <main>
      <Header />

      <section className="mx-auto grid min-h-[70vh] max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
            <HeartPulse size={16} /> Doctor onboarding
          </div>
          <h1 className="text-5xl font-black tracking-tight text-slate-950">
            Create a doctor profile on MedBalkan.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Doctors can create a verified profile, receive appointment requests and manage patient demand from their dashboard.
          </p>
        </div>

        <div className="card p-6 shadow-xl shadow-slate-100">
          <h2 className="text-2xl font-black">Doctor registration</h2>
          <p className="mt-1 text-sm text-slate-500">Create login and first public doctor profile.</p>

          <form onSubmit={registerDoctor} className="mt-6 grid gap-4">
            <Field icon={UserRound} label="Doctor name">
              <input className="w-full bg-transparent outline-none" placeholder="Dr. Name Surname" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </Field>

            <Field icon={Stethoscope} label="Specialty">
              <input className="w-full bg-transparent outline-none" placeholder="Specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
            </Field>

            <div className="grid gap-4 md:grid-cols-2">
              <Field icon={MapPin} label="Country">
                <input className="w-full bg-transparent outline-none" value={country} onChange={(e) => setCountry(e.target.value)} required />
              </Field>
              <Field icon={MapPin} label="City">
                <input className="w-full bg-transparent outline-none" value={city} onChange={(e) => setCity(e.target.value)} required />
              </Field>
            </div>

            <Field icon={Building2} label="Clinic information">
              <input className="w-full bg-transparent outline-none" value={clinic} onChange={(e) => setClinic(e.target.value)} />
            </Field>

            <Field icon={Mail} label="Email">
              <input className="w-full bg-transparent outline-none" type="email" placeholder="doctor@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>

            <Field icon={LockKeyhole} label="Password">
              <input className="w-full bg-transparent outline-none" type="password" placeholder="Minimum 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>

            {error && <div className="flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700"><AlertCircle size={17} /> {error}</div>}
            {status && <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{status}</div>}

            <button className="btn-dark w-full" type="submit">Create doctor profile</button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already registered? <Link href="/login" className="font-black text-slate-950">Login</Link>
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
