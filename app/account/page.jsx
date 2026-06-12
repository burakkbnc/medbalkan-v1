
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays, CheckCircle2, HeartPulse, Mail, ShieldCheck, UserRound,
  Clock3, Stethoscope, Star, ThumbsUp, AlertCircle, Heart, MapPin
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { supabase } from "../../lib/supabase";

function ReviewForm({ appointment, onSaved }) {
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [wouldRecommend, setWouldRecommend] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submitReview() {
    setError("");
    setSaving(true);

    const { data: userData } = await supabase.auth.getUser();
    const patientName =
      userData?.user?.user_metadata?.full_name ||
      appointment.patient_name ||
      "Verified patient";

    const { error } = await supabase.from("reviews").insert({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      appointment_id: appointment.id,
      patient_name: patientName,
      rating,
      review_text: reviewText,
      would_recommend: wouldRecommend,
    });

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    onSaved();
  }

  return (
    <div className="mt-4 rounded-3xl border border-amber-100 bg-amber-50 p-5">
      <div className="mb-4 flex items-center gap-2 font-black text-amber-800">
        <Star size={18} /> Leave a verified review
      </div>

      <div className="grid gap-3">
        <div>
          <div className="mb-2 text-xs font-black uppercase tracking-wide text-amber-700">Rating</div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                type="button"
                key={value}
                onClick={() => setRating(value)}
                className={`rounded-2xl px-4 py-2 font-black ${
                  rating >= value ? "bg-amber-500 text-white" : "bg-white text-amber-700"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <label>
          <span className="mb-2 block text-xs font-black uppercase tracking-wide text-amber-700">
            Review
          </span>
          <textarea
            className="min-h-24 w-full rounded-2xl border border-amber-100 bg-white p-4 text-sm outline-none"
            placeholder="How was your appointment experience?"
            value={reviewText}
            onChange={(event) => setReviewText(event.target.value)}
          />
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-4 text-sm font-bold text-amber-800">
          <input type="checkbox" checked={wouldRecommend} onChange={(event) => setWouldRecommend(event.target.checked)} />
          I would recommend this doctor
        </label>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">
            <AlertCircle size={17} /> {error}
          </div>
        )}

        <button onClick={submitReview} disabled={saving} className="btn-dark">
          {saving ? "Saving..." : "Submit review"}
        </button>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadUserAndAppointments() {
    setLoading(true);

    const { data } = await supabase.auth.getUser();
    const currentUser = data?.user || null;
    setUser(currentUser);

    if (!currentUser) {
      setAppointments([]);
      setReviews([]);
      setFavorites([]);
      setLoading(false);
      return;
    }

    const { data: appointmentData } = await supabase
      .from("appointments")
      .select("*, doctors(name, title)")
      .eq("patient_id", currentUser.id)
      .order("created_at", { ascending: false });

    setAppointments(appointmentData || []);

    const { data: reviewData } = await supabase
      .from("reviews")
      .select("*")
      .eq("patient_id", currentUser.id);

    setReviews(reviewData || []);

    const { data: favoriteRows, error: favoriteError } = await supabase
      .from("favorite_doctors")
      .select("*")
      .eq("patient_id", currentUser.id);

    if (favoriteError) {
      console.error("Favorite rows error:", favoriteError);
      setFavorites([]);
      setLoading(false);
      return;
    }

    const doctorIds = (favoriteRows || []).map((item) => item.doctor_id);

    let favoriteDoctors = [];

    if (doctorIds.length > 0) {
      const { data: doctorsData, error: doctorsError } = await supabase
        .from("doctors")
        .select("id, name, title, city, country, photo_url, rating, review_count")
        .in("id", doctorIds);

      if (doctorsError) {
        console.error("Favorite doctors data error:", doctorsError);
      }

      favoriteDoctors = (favoriteRows || []).map((favorite) => ({
        ...favorite,
        doctors: (doctorsData || []).find(
          (doctor) => Number(doctor.id) === Number(favorite.doctor_id)
        ),
      }));
    }

    setFavorites(favoriteDoctors);
    setLoading(false);
  }

  useEffect(() => {
    loadUserAndAppointments();
  }, []);

  async function removeFavorite(favoriteId) {
    await supabase.from("favorite_doctors").delete().eq("id", favoriteId);
    loadUserAndAppointments();
  }

  if (loading) {
    return (
      <main>
        <Header />
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="card p-8 text-center font-bold text-slate-500">Loading account...</div>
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
            <h1 className="text-3xl font-black">Please login first</h1>
            <p className="mt-2 text-slate-500">You need an account to view this page.</p>
            <Link href="/login" className="btn-dark mt-6 inline-block">Login</Link>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  const fullName = user.user_metadata?.full_name || "MedBalkan patient";
  const role = user.user_metadata?.role || "patient";

  function hasReview(appointmentId) {
    return reviews.some((review) => review.appointment_id === appointmentId);
  }

  return (
    <main>
      <Header />
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            <HeartPulse size={16} /> Patient panel
          </div>
          <h1 className="text-5xl font-black tracking-tight text-slate-950">Welcome, {fullName}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            Track appointments, save doctors and leave verified reviews after completed visits.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-4">
          <div className="card p-6"><UserRound className="text-emerald-600" /><h3 className="mt-4 font-black">Account type</h3><p className="mt-2 text-slate-600">{role}</p></div>
          <div className="card p-6"><Mail className="text-emerald-600" /><h3 className="mt-4 font-black">Email</h3><p className="mt-2 break-all text-slate-600">{user.email}</p></div>
          <div className="card p-6"><ShieldCheck className="text-emerald-600" /><h3 className="mt-4 font-black">Verified reviews</h3><p className="mt-2 text-slate-600">{reviews.length} review submitted</p></div>
          <div className="card p-6"><Heart className="text-red-500" /><h3 className="mt-4 font-black">Favorites</h3><p className="mt-2 text-slate-600">{favorites.length} saved doctors</p></div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_.8fr]">
          <div className="card p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black">My appointment requests</h2>
                <p className="text-sm text-slate-500">Completed appointments can receive verified reviews.</p>
              </div>
              <CalendarDays className="text-emerald-600" />
            </div>

            {appointments.length === 0 ? (
              <div className="rounded-3xl bg-slate-50 p-6 text-center">
                <CheckCircle2 className="mx-auto text-emerald-600" />
                <h3 className="mt-4 font-black">No appointment requests yet</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Book a doctor appointment and it will appear here.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {appointments.map((appointment) => {
                  const reviewed = hasReview(appointment.id);
                  return (
                    <div key={appointment.id} className="rounded-3xl border border-slate-100 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-black text-slate-950">{appointment.doctors?.name || "Doctor"}</div>
                          <div className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                            <Stethoscope size={15} /> {appointment.doctors?.title || "Specialist"}
                          </div>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-black ${
                          appointment.status === "completed"
                            ? "bg-sky-50 text-sky-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          {appointment.status}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <Clock3 size={15} /> {appointment.appointment_day || appointment.appointment_date} · {appointment.appointment_time}
                        </span>
                        <span>{appointment.appointment_type}</span>
                        <span>{appointment.patient_phone}</span>
                      </div>

                      {appointment.note && (
                        <p className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">{appointment.note}</p>
                      )}

                      {appointment.status === "completed" && !reviewed && (
                        <ReviewForm appointment={appointment} onSaved={loadUserAndAppointments} />
                      )}

                      {appointment.status === "completed" && reviewed && (
                        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
                          <CheckCircle2 size={17} /> Review submitted
                        </div>
                      )}

                      {appointment.status !== "completed" && (
                        <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                          Review form appears after the doctor marks this appointment as completed.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-6">
            <div className="card p-6">
              <div className="mb-5 flex items-center gap-2">
                <Heart className="text-red-500" />
                <div>
                  <h2 className="text-2xl font-black">Favorite doctors</h2>
                  <p className="text-sm text-slate-500">Doctors saved for later comparison or booking.</p>
                </div>
              </div>

              {favorites.length === 0 ? (
                <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">
                  No favorite doctors yet. Open a doctor profile and click “Save doctor”.
                </div>
              ) : (
                <div className="grid gap-3">
                  {favorites.map((favorite) => {
                    const doctor = favorite.doctors;
                    return (
                      <div key={favorite.id} className="rounded-3xl border border-slate-100 p-4">
                        <div className="flex gap-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                            {doctor?.photo_url ? (
                              <img src={doctor.photo_url} alt={doctor.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-sm font-black text-slate-400">DR</div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-black text-slate-950">{doctor?.name || `Doctor #${favorite.doctor_id}`}</div>
                            <div className="text-sm text-slate-500">{doctor?.title || "Specialist"}</div>
                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <MapPin size={13} /> {doctor?.city || "—"}, {doctor?.country || "—"}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex gap-2">
                          <Link href={`/doctors/${favorite.doctor_id}`} className="flex-1 rounded-2xl bg-slate-950 px-4 py-2 text-center text-sm font-black text-white">
                            View
                          </Link>
                          <button onClick={() => removeFavorite(favorite.id)} className="rounded-2xl bg-red-50 px-4 py-2 text-sm font-black text-red-700">
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card bg-slate-950 p-6 text-white">
              <h2 className="text-2xl font-black">Review rules</h2>
              <div className="mt-5 grid gap-3 text-sm text-slate-300">
                <div>✓ Only completed appointments can be reviewed</div>
                <div>✓ One review per appointment</div>
                <div>✓ Ratings update doctor profile automatically</div>
                <div>✓ Favorite doctors stay in patient account</div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-2 text-emerald-700">
                <ThumbsUp size={18} />
                <h2 className="text-2xl font-black text-slate-950">Trust layer</h2>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Verified review flow and saved doctors turn MedBalkan into a recurring patient experience.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
