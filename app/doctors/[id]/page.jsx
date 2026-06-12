"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  BadgeCheck, Building2, CalendarDays, CheckCircle2, Clock3, CreditCard,
  Languages, MapPin, MessageCircle, ShieldCheck, Star, Stethoscope, User,
  Mail, Phone, FileText, Video, AlertCircle, ThumbsUp, Heart
} from "lucide-react";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { supabase } from "../../../lib/supabase";

function InfoCard({ icon: Icon, value, label }) {
  return (
    <div className="rounded-3xl bg-slate-50 p-5">
      <Icon className="mb-2 text-slate-500" />
      <b className="text-xl">{value}</b>
      <div className="mt-1 text-sm text-slate-500">{label}</div>
    </div>
  );
}

function InputField({ icon: Icon, label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">{label}</span>
      <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
        <Icon size={17} className="text-slate-400" />
        <input type={type} className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      </div>
    </label>
  );
}

function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, count) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + count);
  return copy;
}

function getWeekdayFromISO(isoDate) {
  if (!isoDate) return "Monday";
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

function formatHumanDate(isoDate) {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const fallbackSlots = ["09:30", "11:00", "14:30", "17:00"];

export default function DoctorDetailPage() {
  const params = useParams();
  const today = useMemo(() => toISODate(new Date()), []);
  const maxDate = useMemo(() => toISODate(addDays(new Date(), 90)), []);

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [recommendRate, setRecommendRate] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [favoriteId, setFavoriteId] = useState(null);
  const [favoriteNotice, setFavoriteNotice] = useState("");
  const [availableSlots, setAvailableSlots] = useState(fallbackSlots);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedWeekday, setSelectedWeekday] = useState(getWeekdayFromISO(today));

  const [slot, setSlot] = useState("11:00");
  const [appointmentKind, setAppointmentKind] = useState("Clinic");
  const [done, setDone] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientNote, setPatientNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSelectedWeekday(getWeekdayFromISO(selectedDate));
  }, [selectedDate]);

  useEffect(() => {
    async function loadDoctor() {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user || null;
      setCurrentUser(user);

      if (user) {
        setPatientEmail(user.email || "");
        setPatientName(user.user_metadata?.full_name || "");
      }

      const { data, error } = await supabase
        .from("doctors")
        .select("*")
        .eq("id", params.id)
        .single();

      if (!error && data) {
        const mappedDoctor = {
          id: data.id,
          name: data.name,
          specialty: data.title || "Specialist",
          country: data.country || "Albania",
          city: data.city || "Tirana",
          clinic: data.clinic_name || "Balkan Medical Center",
          rating: data.rating || 0,
          reviews: data.review_count || 0,
          price: data.consultation_price || 0,
          languages: data.languages_text || (Array.isArray(data.languages) ? data.languages.join(" / ") : "EN"),
          appointmentType: "Clinic / Online",
          sponsored: data.is_sponsored || data.is_featured || false,
          about: data.bio || "",
          photoUrl: data.photo_url || "",
        };

        setDoctor(mappedDoctor);

        const { data: slots } = await supabase
          .from("doctor_availability")
          .select("*")
          .eq("doctor_id", data.id)
          .eq("weekday", selectedWeekday)
          .eq("is_active", true)
          .order("slot_time", { ascending: true });

        const slotList = (slots || []).map((item) => item.slot_time);
        const finalSlots = slotList.length ? slotList : fallbackSlots;
        setAvailableSlots(finalSlots);
        setSlot(finalSlots[0] || "11:00");

        const { data: reviewData } = await supabase
          .from("reviews")
          .select("*")
          .eq("doctor_id", data.id)
          .order("created_at", { ascending: false });

        const list = reviewData || [];
        setReviews(list);

        if (list.length) {
          const recommended = list.filter((item) => item.would_recommend).length;
          setRecommendRate(Math.round((recommended / list.length) * 100));
        } else {
          setRecommendRate(0);
        }

        if (user) {
          const { data: favoriteData } = await supabase
            .from("favorite_doctors")
            .select("*")
            .eq("doctor_id", data.id)
            .eq("patient_id", user.id)
            .maybeSingle();

          setFavoriteId(favoriteData?.id || null);
        }
      }

      setLoading(false);
    }

    loadDoctor();
  }, [params.id, selectedWeekday]);

  async function toggleFavorite() {
    setFavoriteNotice("");

    if (!currentUser) {
      setFavoriteNotice("Please login to save this doctor.");
      return;
    }

    if (!doctor) return;

    if (favoriteId) {
      const { error } = await supabase
        .from("favorite_doctors")
        .delete()
        .eq("id", favoriteId);

      if (error) {
        setFavoriteNotice(error.message);
        return;
      }

      setFavoriteId(null);
      setFavoriteNotice("Doctor removed from favorites.");
      return;
    }

    const { data, error } = await supabase
      .from("favorite_doctors")
      .insert({
        patient_id: currentUser.id,
        doctor_id: doctor.id,
      })
      .select()
      .single();

    if (error) {
      setFavoriteNotice(error.message);
      return;
    }

    setFavoriteId(data?.id || true);
    setFavoriteNotice("Doctor saved to favorites.");
  }

  if (loading) {
    return (
      <main><Header /><section className="mx-auto max-w-7xl px-6 py-20"><div className="card p-8 text-center font-bold text-slate-500">Loading doctor...</div></section></main>
    );
  }

  if (!doctor) return notFound();

  const expertise = [doctor.specialty, "Second opinion", "Patient consultation", "Treatment planning"];

  async function submitAppointment() {
    if (!patientName.trim() || !patientPhone.trim()) {
      setError("Please enter patient name and phone number.");
      return;
    }

    if (!selectedDate) {
      setError("Please choose an appointment date.");
      return;
    }

    if (!consent) {
      setError("Please accept the patient data consent before sending request.");
      return;
    }

    setError("");

    const { data: createdAppointment, error } = await supabase
      .from("appointments")
      .insert({
        doctor_id: doctor.id,
        patient_id: currentUser?.id || null,
        patient_name: patientName,
        patient_email: patientEmail,
        patient_phone: patientPhone,
        appointment_day: selectedDate,
        appointment_date: selectedWeekday,
        appointment_time: slot,
        appointment_type: appointmentKind,
        note: patientNote,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    await supabase.from("doctor_notifications").insert({
      doctor_id: doctor.id,
      appointment_id: createdAppointment?.id || null,
      title: "New appointment request",
      message: `${patientName} requested a ${appointmentKind} appointment on ${selectedDate} at ${slot}.`,
      is_read: false,
    });

    setDone(true);
  }

  return (
    <main>
      <Header />

      <section className="mx-auto max-w-7xl px-6 py-10">
        <Link href="/" className="text-sm font-bold text-slate-500 hover:text-slate-950">← Back to search</Link>

        <div className="card mt-6 overflow-hidden shadow-xl shadow-slate-100">
          <div className="h-28 bg-gradient-to-r from-emerald-100 via-sky-50 to-indigo-100" />

          <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1fr_400px]">
            <div>
              <div className="flex flex-col gap-5 md:flex-row md:items-start">
                <div className="h-36 w-36 shrink-0 overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-xl">
                  {doctor.photoUrl ? <img src={doctor.photoUrl} alt={doctor.name} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-4xl font-black text-slate-400">DR</div>}
                </div>
                <div className="pt-2">
                  <div className="mb-3 inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
                    Verified MedBalkan profile
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-4xl font-black tracking-tight text-slate-950">{doctor.name}</h1>
                    <BadgeCheck className="text-emerald-600" />
                    {doctor.sponsored && <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">Sponsored</span>}
                  </div>
                  <div className="mt-2 text-lg font-semibold text-slate-700">{doctor.specialty}</div>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1"><Building2 size={16} /> {doctor.clinic}</span>
                    <span className="flex items-center gap-1"><MapPin size={16} /> {doctor.city}, {doctor.country}</span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      onClick={toggleFavorite}
                      className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-black transition ${
                        favoriteId
                          ? "bg-red-50 text-red-700 hover:bg-red-100"
                          : "bg-slate-950 text-white hover:bg-slate-800"
                      }`}
                    >
                      <Heart size={17} fill={favoriteId ? "currentColor" : "none"} />
                      {favoriteId ? "Saved doctor" : "Save doctor"}
                    </button>

                    {favoriteNotice && (
                      <span className="text-sm font-bold text-slate-500">
                        {favoriteNotice}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-3 md:grid-cols-4">
                <InfoCard icon={Star} value={doctor.rating || 0} label={`${doctor.reviews || 0} reviews`} />
                <InfoCard icon={ThumbsUp} value={reviews.length ? `${recommendRate}%` : "—"} label="Recommend rate" />
                <InfoCard icon={Languages} value={doctor.languages} label="Languages" />
                <InfoCard icon={CreditCard} value={`€${doctor.price}`} label="Consultation from" />
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
                <div>
                  <h2 className="text-2xl font-black">About doctor</h2>
                  <p className="mt-3 leading-8 text-slate-600">{doctor.about}</p>
                  <div className="mt-6 rounded-3xl border border-emerald-100 bg-emerald-50 p-5">
                    <div className="flex items-center gap-2 font-black text-emerald-800"><ShieldCheck size={18} /> Trust layer</div>
                    <p className="mt-2 text-sm leading-6 text-emerald-900/80">Only completed appointments can create verified reviews.</p>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-black">Areas of expertise</h2>
                  <div className="mt-4 grid gap-3">
                    {expertise.map((item) => (
                      <div key={item} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                        <Stethoscope className="text-emerald-600" size={18} />
                        <span className="font-semibold text-slate-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <h2 className="mb-4 text-2xl font-black">Verified patient reviews</h2>

                {reviews.length === 0 ? (
                  <div className="rounded-3xl bg-slate-50 p-6 text-slate-500">
                    No verified reviews yet.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {reviews.map((review) => (
                      <div key={review.id} className="rounded-3xl bg-slate-50 p-5">
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                          <span className="text-amber-500">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                          <span className="text-slate-400">{review.patient_name || "Verified patient"}</span>
                          {review.would_recommend && (
                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-700">
                              Recommends
                            </span>
                          )}
                        </div>
                        <p className="leading-7 text-slate-600">“{review.review_text || "No written comment."}”</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card h-fit p-6 shadow-xl shadow-slate-100">
              {done ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto text-emerald-600" size={54} />
                  <div className="mt-4 text-2xl font-black">Appointment request sent</div>
                  <p className="mt-2 text-slate-500">{patientName}, your request for {doctor.name} on {formatHumanDate(selectedDate)} at {slot} has been saved.</p>
                  <Link href="/account" className="btn-dark mt-6 inline-block w-full">View my account</Link>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-black">Book appointment</div>
                  <p className="mt-1 text-sm text-slate-500">Choose a date from the calendar and select an available time.</p>

                  <label className="mt-5 block">
                    <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Appointment date</span>
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
                      <CalendarDays size={18} className="text-emerald-700" />
                      <input type="date" min={today} max={maxDate} value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="w-full bg-transparent font-bold text-emerald-800 outline-none" />
                    </div>
                    <div className="mt-2 text-sm font-semibold text-slate-500">Selected: {formatHumanDate(selectedDate)}</div>
                  </label>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    {["Clinic", "Online"].map((item) => (
                      <button key={item} onClick={() => setAppointmentKind(item)} className={`flex flex-col items-center gap-2 rounded-2xl p-4 font-bold ${appointmentKind === item ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-700"}`}>
                        {item === "Clinic" ? <Building2 /> : <Video />} {item}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2">
                    {availableSlots.map((time) => (
                      <button key={time} onClick={() => setSlot(time)} className={`rounded-2xl border py-3 font-semibold ${slot === time ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-700"}`}>{time}</button>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-3">
                    <InputField icon={User} label="Patient name" value={patientName} onChange={setPatientName} placeholder="Full name" />
                    <InputField icon={Phone} label="Phone" value={patientPhone} onChange={setPatientPhone} placeholder="+355 ..." />
                    <InputField icon={Mail} label="Email" value={patientEmail} onChange={setPatientEmail} placeholder="name@email.com" type="email" />
                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-wide text-slate-400">Patient note</span>
                      <div className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                        <FileText size={17} className="mt-1 text-slate-400" />
                        <textarea className="min-h-20 w-full resize-none bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Short note for the clinic..." value={patientNote} onChange={(event) => setPatientNote(event.target.value)} />
                      </div>
                    </label>
                  </div>

                  <label className="mt-4 flex cursor-pointer gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                    <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
                    <span>I agree that my appointment request data can be shared with the selected clinic for scheduling purposes.</span>
                  </label>

                  {error && <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700"><AlertCircle size={17} /> {error}</div>}

                  <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                    <div className="flex items-center gap-2 font-bold text-slate-800"><Clock3 size={16} /> Appointment summary</div>
                    <div className="mt-2">{appointmentKind} appointment with {doctor.name} on {formatHumanDate(selectedDate)} at {slot}</div>
                  </div>

                  <button onClick={submitAppointment} className="btn-dark mt-5 w-full">Send appointment request</button>
                  <div className="mt-4 flex items-center gap-2 text-sm text-slate-500"><MessageCircle size={16} /> Doctor dashboard notification supported</div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
