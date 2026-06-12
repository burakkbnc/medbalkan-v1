
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BadgeCheck,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Crown,
  FileCheck2,
  FileText,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Stethoscope,
  Trash2,
  Upload,
  UserRound,
  XCircle,
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const baseTimes = ["09:30", "11:00", "14:30", "17:00"];

function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

function getWeekDays(startDate) {
  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + index);
    return {
      iso: toISODate(date),
      weekday: date.toLocaleDateString("en-US", { weekday: "long" }),
      label: date.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }),
    };
  });
}

function StatusBadge({ status }) {
  const cls =
    status === "approved"
      ? "bg-emerald-50 text-emerald-700"
      : status === "rejected"
      ? "bg-red-50 text-red-700"
      : status === "completed"
      ? "bg-sky-50 text-sky-700"
      : "bg-amber-50 text-amber-700";
  return <span className={`rounded-full px-3 py-1 text-xs font-black ${cls}`}>{status}</span>;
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

function appointmentClass(status) {
  if (status === "approved") return "border-emerald-200 bg-emerald-50 text-emerald-900";
  if (status === "completed") return "border-sky-200 bg-sky-50 text-sky-900";
  if (status === "rejected") return "border-red-200 bg-red-50 text-red-900";
  return "border-amber-200 bg-amber-50 text-amber-900";
}

export default function DoctorDashboardPage() {
  const [user, setUser] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [newDay, setNewDay] = useState("Monday");
  const [newSlot, setNewSlot] = useState("09:30");
  const [weekOffset, setWeekOffset] = useState(0);
  const [uploadingDocument, setUploadingDocument] = useState("");

  const weekStart = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
  }, [weekOffset]);

  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  async function loadDashboard() {
    setLoading(true);

    const { data } = await supabase.auth.getUser();
    const currentUser = data?.user || null;
    setUser(currentUser);

    if (!currentUser) {
      setLoading(false);
      return;
    }

    const { data: doctorData } = await supabase
      .from("doctors")
      .select("*")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    setDoctor(doctorData || null);

    if (doctorData) {
      const { data: appointmentData } = await supabase
        .from("appointments")
        .select("*")
        .eq("doctor_id", doctorData.id)
        .order("created_at", { ascending: false });

      setAppointments(appointmentData || []);

      const { data: notificationData } = await supabase
        .from("doctor_notifications")
        .select("*")
        .eq("doctor_id", doctorData.id)
        .order("created_at", { ascending: false })
        .limit(10);

      setNotifications(notificationData || []);

      const { data: availabilityData } = await supabase
        .from("doctor_availability")
        .select("*")
        .eq("doctor_id", doctorData.id)
        .eq("is_active", true)
        .order("weekday", { ascending: true })
        .order("slot_time", { ascending: true });

      setAvailability(availabilityData || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const calendarTimes = useMemo(() => {
    const fromAvailability = availability.map((item) => item.slot_time);
    const fromAppointments = appointments.map((item) => item.appointment_time);
    return Array.from(new Set([...baseTimes, ...fromAvailability, ...fromAppointments])).sort();
  }, [availability, appointments]);

  function getAvailability(day, time) {
    return availability.find((item) => item.weekday === day.weekday && item.slot_time === time);
  }

  function getAppointment(day, time) {
    return appointments.find((item) => {
      const dateMatch = item.appointment_day ? item.appointment_day === day.iso : item.appointment_date === day.weekday;
      return dateMatch && item.appointment_time === time;
    });
  }

  async function updateAppointmentStatus(id, status) {
    setNotice("");
    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);

    if (error) {
      setNotice(error.message);
      return;
    }

    setNotice(`Appointment marked as ${status}.`);
    loadDashboard();
  }

  async function addSlot() {
    if (!doctor || !newSlot.trim()) return;
    setNotice("");

    const { error } = await supabase.from("doctor_availability").insert({
      doctor_id: doctor.id,
      weekday: newDay,
      slot_time: newSlot,
      is_active: true,
    });

    if (error) {
      setNotice(error.message);
      return;
    }

    setNotice("Calendar slot added.");
    setNewSlot("");
    loadDashboard();
  }

  async function deleteSlot(id) {
    const { error } = await supabase.from("doctor_availability").delete().eq("id", id);

    if (error) {
      setNotice(error.message);
      return;
    }

    setNotice("Calendar slot removed.");
    loadDashboard();
  }

  async function markNotificationsRead() {
    if (!doctor) return;
    await supabase.from("doctor_notifications").update({ is_read: true }).eq("doctor_id", doctor.id);
    loadDashboard();
  }

  async function uploadVerificationDocument(event, fieldName) {
    const file = event.target.files?.[0];
    if (!file || !doctor || !user) return;

    setNotice("");
    setUploadingDocument(fieldName);

    const extension = file.name.split(".").pop();
    const filePath = `${user.id}/doctor-${doctor.id}-${fieldName}-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("doctor-documents")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      setUploadingDocument("");
      setNotice(uploadError.message);
      return;
    }

    const { data } = supabase.storage.from("doctor-documents").getPublicUrl(filePath);
    const publicUrl = data?.publicUrl || "";

    const { error: updateError } = await supabase
      .from("doctors")
      .update({
        [fieldName]: publicUrl,
        verification_status: "pending",
      })
      .eq("id", doctor.id);

    if (updateError) {
      setUploadingDocument("");
      setNotice(updateError.message);
      return;
    }

    setUploadingDocument("");
    setNotice("Verification document uploaded. Admin review is now pending.");
    loadDashboard();
  }

  if (loading) {
    return (
      <main>
        <Header />
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="card p-8 text-center font-bold text-slate-500">Loading doctor dashboard...</div>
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
            <h1 className="text-3xl font-black">Doctor login required</h1>
            <p className="mt-2 text-slate-500">Please login with a doctor account.</p>
            <Link href="/login" className="btn-dark mt-6 inline-block">Login</Link>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  if (!doctor) {
    return (
      <main>
        <Header />
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="card p-8 text-center">
            <AlertCircle className="mx-auto text-amber-600" size={42} />
            <h1 className="mt-4 text-3xl font-black">No doctor profile found</h1>
            <p className="mt-2 text-slate-500">This account is logged in but not linked to a doctor profile yet.</p>
            <Link href="/register-doctor" className="btn-dark mt-6 inline-block">Create doctor profile</Link>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  const pendingCount = appointments.filter((item) => item.status === "pending").length;
  const approvedCount = appointments.filter((item) => item.status === "approved").length;
  const unreadCount = notifications.filter((item) => !item.is_read).length;

  return (
    <main>
      <Header />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
              <Stethoscope size={16} /> Doctor dashboard
            </div>
            <h1 className="text-5xl font-black tracking-tight text-slate-950">{doctor.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
              Manage real-date appointments, verification documents and premium visibility.
            </p>
          </div>
          <Link href={`/doctors/${doctor.id}`} className="btn-dark inline-block text-center">View public profile</Link>
        </div>

        {notice && <div className="mb-6 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">{notice}</div>}

        <div className="grid gap-5 md:grid-cols-4">
          <div className="card p-6"><CalendarDays className="text-emerald-600" /><div className="mt-4 text-3xl font-black">{appointments.length}</div><p className="text-sm text-slate-500">Total requests</p></div>
          <div className="card p-6"><Clock3 className="text-amber-600" /><div className="mt-4 text-3xl font-black">{pendingCount}</div><p className="text-sm text-slate-500">Pending</p></div>
          <div className="card p-6"><CheckCircle2 className="text-emerald-600" /><div className="mt-4 text-3xl font-black">{approvedCount}</div><p className="text-sm text-slate-500">Approved</p></div>
          <div className="card p-6"><Bell className="text-indigo-600" /><div className="mt-4 text-3xl font-black">{unreadCount}</div><p className="text-sm text-slate-500">Unread alerts</p></div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
          <div className="grid gap-6">
            <div className="card overflow-hidden p-6">
              <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-2xl font-black">Real date calendar</h2>
                  <p className="text-sm text-slate-500">Open slots repeat by weekday; appointments are tied to real dates.</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setWeekOffset(weekOffset - 1)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-600">Previous</button>
                  <button onClick={() => setWeekOffset(0)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-600">This week</button>
                  <button onClick={() => setWeekOffset(weekOffset + 1)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-600">Next</button>
                </div>
              </div>

              <div className="mb-5 grid gap-2 md:grid-cols-[140px_120px_auto]">
                <select value={newDay} onChange={(e) => setNewDay(e.target.value)} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-bold outline-none">
                  {weekdays.map((day) => <option key={day}>{day}</option>)}
                </select>
                <input value={newSlot} onChange={(e) => setNewSlot(e.target.value)} placeholder="09:30" className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-bold outline-none" />
                <button onClick={addSlot} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white"><Plus size={16} /> Add weekly slot</button>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[980px]">
                  <div className="grid grid-cols-[90px_repeat(7,1fr)] border-b border-slate-100 bg-slate-50 text-sm font-black text-slate-500">
                    <div className="p-3">Time</div>
                    {weekDays.map((day) => (
                      <div key={day.iso} className="border-l border-slate-100 p-3">
                        <div>{day.label}</div>
                        <div className="text-xs font-semibold text-slate-400">{day.iso}</div>
                      </div>
                    ))}
                  </div>

                  {calendarTimes.map((time) => (
                    <div key={time} className="grid min-h-28 grid-cols-[90px_repeat(7,1fr)] border-b border-slate-100">
                      <div className="bg-slate-50 p-3 text-sm font-black text-slate-500">{time}</div>

                      {weekDays.map((day) => {
                        const appointment = getAppointment(day, time);
                        const slot = getAvailability(day, time);

                        return (
                          <div key={`${day.iso}-${time}`} className="relative border-l border-slate-100 p-2">
                            {appointment ? (
                              <div className={`rounded-2xl border p-3 text-xs ${appointmentClass(appointment.status)}`}>
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  <b className="line-clamp-1">{appointment.patient_name}</b>
                                  <StatusBadge status={appointment.status} />
                                </div>
                                <div className="mb-1 flex items-center gap-1"><Phone size={12} /> {appointment.patient_phone}</div>
                                <div className="mb-2">{appointment.appointment_type}</div>
                                <div className="flex flex-wrap gap-1">
                                  <button onClick={() => updateAppointmentStatus(appointment.id, "approved")} className="rounded-full bg-emerald-600 px-2 py-1 font-black text-white">Approve</button>
                                  <button onClick={() => updateAppointmentStatus(appointment.id, "completed")} className="rounded-full bg-sky-600 px-2 py-1 font-black text-white">Done</button>
                                  <button onClick={() => updateAppointmentStatus(appointment.id, "rejected")} className="rounded-full bg-red-100 px-2 py-1 font-black text-red-700">Reject</button>
                                </div>
                              </div>
                            ) : slot ? (
                              <div className="group rounded-2xl border border-emerald-100 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
                                Open weekly slot
                                <button onClick={() => deleteSlot(slot.id)} className="mt-2 hidden items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-black text-slate-500 group-hover:inline-flex"><Trash2 size={12} /> remove</button>
                              </div>
                            ) : (
                              <div className="h-full rounded-2xl border border-dashed border-slate-100 bg-slate-50/40" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="mb-5 flex items-center gap-3">
                <FileCheck2 className="text-emerald-600" />
                <div>
                  <h2 className="text-2xl font-black">Doctor verification</h2>
                  <p className="text-sm text-slate-500">Upload diploma and license documents for admin approval.</p>
                </div>
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-3">
                <VerificationBadge status={doctor.verification_status} />
                {doctor.verification_status === "approved" && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                    <BadgeCheck size={14} /> Verified Doctor
                  </div>
                )}
              </div>

              {doctor.verification_note && (
                <div className="mb-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  <b>Admin note:</b> {doctor.verification_note}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-100 p-5">
                  <FileText className="text-slate-500" />
                  <div className="mt-3 font-black">Diploma</div>
                  <p className="mt-1 text-sm text-slate-500">Upload medical degree document.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white">
                      <Upload size={16} /> {uploadingDocument === "diploma_url" ? "Uploading..." : "Upload"}
                      <input type="file" className="hidden" accept=".pdf,image/*" onChange={(event) => uploadVerificationDocument(event, "diploma_url")} />
                    </label>
                    {doctor.diploma_url && (
                      <a href={doctor.diploma_url} target="_blank" className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
                        View
                      </a>
                    )}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-100 p-5">
                  <ShieldCheck className="text-slate-500" />
                  <div className="mt-3 font-black">License</div>
                  <p className="mt-1 text-sm text-slate-500">Upload professional license or specialization proof.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white">
                      <Upload size={16} /> {uploadingDocument === "license_url" ? "Uploading..." : "Upload"}
                      <input type="file" className="hidden" accept=".pdf,image/*" onChange={(event) => uploadVerificationDocument(event, "license_url")} />
                    </label>
                    {doctor.license_url && (
                      <a href={doctor.license_url} target="_blank" className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
                        View
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="card p-6">
              <div className="mb-4 flex items-center gap-3">
                <Crown className="text-indigo-600" />
                <div>
                  <h2 className="text-2xl font-black">Premium plan</h2>
                  <p className="text-sm text-slate-500">Your visibility and sales package.</p>
                </div>
              </div>

              <div className="rounded-3xl bg-slate-50 p-5">
                <div className="text-sm font-black uppercase tracking-wide text-slate-400">Current plan</div>
                <div className="mt-2 text-3xl font-black">{doctor.plan || "free"}</div>
                <div className="mt-2 text-sm text-slate-500">Status: {doctor.plan_status || "inactive"}</div>
              </div>

              <div className="mt-5 grid gap-3 text-sm text-slate-600">
                <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> Featured search visibility</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> Sponsored profile badge</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> Higher conversion in patient search</div>
              </div>

              <div className="mt-5 rounded-3xl bg-indigo-50 p-5">
                <div className="font-black text-indigo-800">Premium pricing demo</div>
                <div className="mt-2 text-3xl font-black text-indigo-950">€49/mo</div>
                <p className="mt-2 text-sm leading-6 text-indigo-900/70">
                  Payment integration will be activated after launch. Admin can activate premium manually for demos.
                </p>
              </div>
            </div>

            <div className="card p-6">
              <div className="mb-5 flex items-center justify-between">
                <div><h2 className="text-2xl font-black">Notifications</h2><p className="text-sm text-slate-500">New appointment alerts.</p></div>
                <button onClick={markNotificationsRead} className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white">Mark read</button>
              </div>

              {notifications.length === 0 ? (
                <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">No notifications yet.</div>
              ) : (
                <div className="grid gap-3">
                  {notifications.map((item) => (
                    <div key={item.id} className={`rounded-3xl border p-4 ${item.is_read ? "border-slate-100 bg-white" : "border-indigo-100 bg-indigo-50"}`}>
                      <div className="font-black text-slate-950">{item.title}</div>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{item.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6">
              <h2 className="text-2xl font-black">Latest requests</h2>
              <p className="mt-1 text-sm text-slate-500">Latest appointment cards.</p>

              <div className="mt-5 grid gap-3">
                {appointments.slice(0, 5).map((appointment) => (
                  <div key={appointment.id} className="rounded-3xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-black text-slate-950">{appointment.patient_name}</div>
                        <div className="mt-1 flex items-center gap-1 text-sm text-slate-500"><Clock3 size={14} /> {appointment.appointment_day || appointment.appointment_date} · {appointment.appointment_time}</div>
                        <div className="mt-1 flex items-center gap-1 text-sm text-slate-500"><Mail size={14} /> {appointment.patient_email || "No email"}</div>
                      </div>
                      <StatusBadge status={appointment.status} />
                    </div>
                  </div>
                ))}

                {appointments.length === 0 && <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">No appointment request yet.</div>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
