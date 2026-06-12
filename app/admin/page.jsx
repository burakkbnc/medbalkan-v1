
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Crown,
  Eye,
  FileCheck2,
  Heart,
  MessageSquare,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="card p-6">
      <Icon className="text-emerald-600" />
      <div className="mt-4 text-3xl font-black text-slate-950">{value}</div>
      <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
      {note && <p className="mt-3 text-xs leading-5 text-slate-400">{note}</p>}
    </div>
  );
}

function StatusBadge({ status }) {
  const cls =
    status === "approved"
      ? "bg-emerald-50 text-emerald-700"
      : status === "pending"
      ? "bg-amber-50 text-amber-700"
      : "bg-red-50 text-red-700";

  return <span className={`rounded-full px-3 py-1 text-xs font-black ${cls}`}>{status || "approved"}</span>;
}

function VerificationBadge({ status }) {
  const cls =
    status === "approved"
      ? "bg-emerald-50 text-emerald-700"
      : status === "pending"
      ? "bg-amber-50 text-amber-700"
      : status === "rejected"
      ? "bg-red-50 text-red-700"
      : "bg-slate-100 text-slate-600";

  return <span className={`rounded-full px-3 py-1 text-xs font-black ${cls}`}>{status || "not_submitted"}</span>;
}

function AppointmentBadge({ status }) {
  const cls =
    status === "completed"
      ? "bg-sky-50 text-sky-700"
      : status === "approved"
      ? "bg-emerald-50 text-emerald-700"
      : status === "rejected"
      ? "bg-red-50 text-red-700"
      : "bg-amber-50 text-amber-700";

  return <span className={`rounded-full px-3 py-1 text-xs font-black ${cls}`}>{status}</span>;
}

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadAdmin() {
    setLoading(true);

    const { data: authData } = await supabase.auth.getUser();
    const currentUser = authData?.user || null;
    setUser(currentUser);

    if (!currentUser) {
      setLoading(false);
      return;
    }

    const { data: doctorData } = await supabase
      .from("doctors")
      .select("*")
      .order("id", { ascending: false });

    setDoctors(doctorData || []);

    const { data: appointmentData } = await supabase
      .from("appointments")
      .select("*, doctors(id, name, title)")
      .order("created_at", { ascending: false });

    setAppointments(appointmentData || []);

    const { data: reviewData } = await supabase
      .from("reviews")
      .select("*, doctors(id, name)")
      .order("created_at", { ascending: false });

    setReviews(reviewData || []);

    const { data: favoriteData } = await supabase
      .from("favorite_doctors")
      .select("*");

    setFavorites(favoriteData || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAdmin();
  }, []);

  const filteredDoctors = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return doctors;

    return doctors.filter((doctor) =>
      [
        doctor.name,
        doctor.title,
        doctor.city,
        doctor.country,
        doctor.clinic_name,
        doctor.plan,
        doctor.admin_status,
        doctor.verification_status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [doctors, query]);

  const stats = useMemo(() => {
    const pendingAppointments = appointments.filter((item) => item.status === "pending").length;
    const approvedAppointments = appointments.filter((item) => item.status === "approved").length;
    const completedAppointments = appointments.filter((item) => item.status === "completed").length;
    const pendingDoctors = doctors.filter((item) => item.admin_status === "pending").length;
    const pendingVerification = doctors.filter((item) => item.verification_status === "pending").length;
    const verifiedDoctors = doctors.filter((item) => item.verification_status === "approved").length;
    const premiumDoctors = doctors.filter((item) => item.plan === "premium" || item.is_featured).length;
    const avgRating =
      doctors.length > 0
        ? (doctors.reduce((sum, doctor) => sum + Number(doctor.rating || 0), 0) / doctors.length).toFixed(1)
        : "0";

    return {
      pendingAppointments,
      approvedAppointments,
      completedAppointments,
      pendingDoctors,
      pendingVerification,
      verifiedDoctors,
      premiumDoctors,
      avgRating,
    };
  }, [doctors, appointments]);

  async function updateDoctor(id, updates) {
    setNotice("");

    const payload = { ...updates };

    if (updates.plan === "premium") {
      payload.plan_status = "active";
      payload.is_featured = true;
      payload.is_sponsored = true;
      payload.premium_started_at = new Date().toISOString();
    }

    if (updates.plan === "free") {
      payload.plan_status = "inactive";
      payload.is_featured = false;
      payload.is_sponsored = false;
      payload.premium_until = null;
    }

    const { error } = await supabase.from("doctors").update(payload).eq("id", id);

    if (error) {
      setNotice(error.message);
      return;
    }

    setNotice("Doctor updated successfully.");
    loadAdmin();
  }

  if (loading) {
    return (
      <main>
        <Header />
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="card p-8 text-center font-bold text-slate-500">Loading admin dashboard...</div>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <Header />
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="card p-8 text-center">
            <h1 className="text-3xl font-black">Admin login required</h1>
            <p className="mt-2 text-slate-500">Please login before opening the admin dashboard.</p>
            <Link href="/login" className="btn-dark mt-6 inline-block">Login</Link>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main>
      <Header />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
              <ShieldCheck size={16} /> MedBalkan Control Center
            </div>
            <h1 className="text-5xl font-black tracking-tight text-slate-950">Admin Dashboard</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
              Manage doctors, verification, premium visibility, appointments and marketplace signals.
            </p>
          </div>

          <div className="rounded-3xl bg-slate-950 p-5 text-white">
            <div className="text-xs font-black uppercase tracking-wide text-emerald-300">Signed in as</div>
            <div className="mt-1 max-w-xs truncate font-black">{user.email}</div>
          </div>
        </div>

        {notice && <div className="mb-6 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">{notice}</div>}

        <div className="grid gap-5 md:grid-cols-4">
          <StatCard icon={Stethoscope} label="Doctors" value={doctors.length} note={`${stats.pendingDoctors} pending review`} />
          <StatCard icon={FileCheck2} label="Verified doctors" value={stats.verifiedDoctors} note={`${stats.pendingVerification} pending verification`} />
          <StatCard icon={Crown} label="Premium doctors" value={stats.premiumDoctors} note="Premium or featured doctors" />
          <StatCard icon={CalendarDays} label="Appointments" value={appointments.length} note={`${stats.pendingAppointments} pending requests`} />
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-4">
          <StatCard icon={CheckCircle2} label="Completed" value={stats.completedAppointments} note="Completed appointments" />
          <StatCard icon={Activity} label="Approved" value={stats.approvedAppointments} note="Confirmed appointments" />
          <StatCard icon={MessageSquare} label="Reviews" value={reviews.length} note={`Average rating ${stats.avgRating}`} />
          <StatCard icon={Heart} label="Favorites" value={favorites.length} note="Saved doctor signals" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
          <div className="card p-6">
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-black">Doctor management</h2>
                <p className="text-sm text-slate-500">Approve profiles, verify doctors and manage premium plans.</p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                <Search size={17} className="text-slate-400" />
                <input className="bg-transparent text-sm outline-none" placeholder="Search doctor..." value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-slate-100">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="p-4">Doctor</th>
                    <th className="p-4">Specialty</th>
                    <th className="p-4">Rating</th>
                    <th className="p-4">Profile</th>
                    <th className="p-4">Verification</th>
                    <th className="p-4">Plan</th>
                    <th className="p-4">Documents</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredDoctors.map((doctor) => (
                    <tr key={doctor.id} className="bg-white align-top">
                      <td className="p-4">
                        <div className="flex gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                            {doctor.photo_url ? (
                              <img src={doctor.photo_url} alt={doctor.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-xs font-black text-slate-400">DR</div>
                            )}
                          </div>
                          <div>
                            <div className="font-black text-slate-950">{doctor.name}</div>
                            <div className="text-xs text-slate-400">{doctor.city || "—"}, {doctor.country || "—"}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-slate-600">{doctor.title || "Specialist"}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 font-black text-slate-700">
                          <Star size={14} className="text-amber-500" /> {doctor.rating || 0}
                        </div>
                        <div className="text-xs text-slate-400">{doctor.review_count || 0} reviews</div>
                      </td>
                      <td className="p-4"><StatusBadge status={doctor.admin_status || "approved"} /></td>
                      <td className="p-4">
                        <VerificationBadge status={doctor.verification_status || "not_submitted"} />
                        {doctor.verification_status === "approved" && (
                          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-700">
                            <BadgeCheck size={13} /> Verified
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${doctor.plan === "premium" ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-600"}`}>
                          {doctor.plan || "free"}
                        </span>
                        {doctor.is_featured && <div className="mt-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">Featured</div>}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-2">
                          {doctor.diploma_url ? <a href={doctor.diploma_url} target="_blank" className="font-bold text-emerald-700">Diploma</a> : <span className="text-slate-400">No diploma</span>}
                          {doctor.license_url ? <a href={doctor.license_url} target="_blank" className="font-bold text-emerald-700">License</a> : <span className="text-slate-400">No license</span>}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => updateDoctor(doctor.id, { admin_status: "approved", is_verified: true })} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">Approve</button>
                          <button onClick={() => updateDoctor(doctor.id, { admin_status: "rejected", is_verified: false })} className="rounded-full bg-red-50 px-3 py-1 text-xs font-black text-red-700">Reject</button>
                          <button onClick={() => updateDoctor(doctor.id, { verification_status: "approved", verification_note: "Documents approved by MedBalkan admin." })} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">Verify</button>
                          <button onClick={() => updateDoctor(doctor.id, { verification_status: "rejected", verification_note: "Verification documents need revision." })} className="rounded-full bg-red-50 px-3 py-1 text-xs font-black text-red-700">Reject Docs</button>
                          <button onClick={() => updateDoctor(doctor.id, { plan: doctor.plan === "premium" ? "free" : "premium" })} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-700">{doctor.plan === "premium" ? "Make Free" : "Premium"}</button>
                          <button onClick={() => updateDoctor(doctor.id, { is_featured: !doctor.is_featured, is_sponsored: !doctor.is_featured })} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">{doctor.is_featured ? "Unfeature" : "Feature"}</button>
                          <Link href={`/doctors/${doctor.id}`} className="rounded-full bg-slate-950 px-3 py-1 text-xs font-black text-white">View</Link>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredDoctors.length === 0 && (
                    <tr>
                      <td colSpan="8" className="p-8 text-center text-slate-500">No doctor found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="card p-6">
              <h2 className="text-2xl font-black">Premium plans</h2>
              <p className="mt-1 text-sm text-slate-500">Demo pricing for sales conversations.</p>

              <div className="mt-5 grid gap-3">
                {[
                  ["Free", "€0", "Basic profile, reviews, appointment requests."],
                  ["Pro", "€29/mo", "Better visibility and more profile content."],
                  ["Premium", "€49/mo", "Featured ranking, sponsored badge and priority visibility."],
                ].map(([name, price, text]) => (
                  <div key={name} className="rounded-3xl border border-slate-100 p-4">
                    <div className="flex items-center justify-between">
                      <div className="font-black">{name}</div>
                      <div className="font-black text-indigo-700">{price}</div>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-2xl font-black">Latest appointments</h2>
              <p className="mt-1 text-sm text-slate-500">Recent patient demand.</p>

              <div className="mt-5 grid gap-3">
                {appointments.slice(0, 6).map((appointment) => (
                  <div key={appointment.id} className="rounded-3xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-black text-slate-950">{appointment.patient_name || "Patient"}</div>
                        <div className="mt-1 text-sm text-slate-500">{appointment.doctors?.name || "Doctor"}</div>
                        <div className="mt-1 text-xs text-slate-400">{appointment.appointment_day || appointment.appointment_date} · {appointment.appointment_time}</div>
                      </div>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">{appointment.status || "pending"}</span>
                    </div>
                  </div>
                ))}

                {appointments.length === 0 && <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">No appointments yet.</div>}
              </div>
            </div>

            <div className="card bg-slate-950 p-6 text-white">
              <div className="flex items-center gap-2 text-sm font-black text-emerald-300"><Eye size={16} /> Sales demo note</div>
              <h2 className="mt-3 text-2xl font-black">Trust + revenue are now visible.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Doctor verification builds safety. Premium plans show how MedBalkan becomes a revenue-generating marketplace.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
