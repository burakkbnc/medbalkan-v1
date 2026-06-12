"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Search, MapPin, Stethoscope, ShieldCheck, Megaphone, Eye, Globe2,
  Languages, Video, Building2, VenusAndMars, CreditCard, Star,
  BarChart3, HeartPulse, CheckCircle2
} from "lucide-react";
import Header from "../components/Header";
import DoctorCard from "../components/DoctorCard";
import Footer from "../components/Footer";
import {
  appointmentTypes, cities, countries, genders, insuranceTypes,
  languages, patientReviews, platformStats, specialties
} from "../lib/demoData";

function FilterBox({ icon: Icon, value, onChange, options }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
      <Icon className="text-slate-400" size={20} />
      <select className="w-full bg-transparent outline-none" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((item) => <option key={item}>{item}</option>)}
      </select>
    </div>
  );
}

export default function HomePage() {
  const [dbDoctors, setDbDoctors] = useState([]);
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("All");
  const [city, setCity] = useState("All");
  const [specialty, setSpecialty] = useState("All");
  const [language, setLanguage] = useState("All");
  const [appointmentType, setAppointmentType] = useState("All");
  const [gender, setGender] = useState("All");
  const [insurance, setInsurance] = useState("All");

  useEffect(() => {
    async function loadDoctors() {
      const { data, error } = await supabase
        .from("doctors")
        .select("*")
        .order("is_featured", { ascending: false })
        .order("is_sponsored", { ascending: false })
        .order("rating", { ascending: false });

      if (error) {
        console.error("Supabase doctors error:", error);
        return;
      }

      setDbDoctors(
        (data || []).map((doctor) => ({
          id: doctor.id,
          name: doctor.name,
          specialty: doctor.title || "Specialist",
          country: doctor.country || "Albania",
          city: doctor.city || "Tirana",
          clinic: doctor.clinic_name || "Balkan Medical Center",
          rating: doctor.rating || 0,
          reviews: doctor.review_count || 0,
          price: doctor.consultation_price || 0,
          languages: doctor.languages_text || (Array.isArray(doctor.languages) ? doctor.languages.join(" / ") : "EN"),
          appointmentType: "Clinic / Online",
          gender: "Male",
          insurance: "Private / Cash",
          sponsored: doctor.is_sponsored || doctor.is_featured || false,
          about: doctor.bio || "",
          photoUrl: doctor.photo_url || "",
          reviewText: doctor.review_count > 0
            ? "Verified patient reviews are available on this profile."
            : "This profile is loaded from the MedBalkan Supabase database.",
        }))
      );
    }

    loadDoctors();
  }, []);

  const filteredDoctors = useMemo(() => {
    return dbDoctors
      .filter((doctor) => country === "All" || doctor.country === country)
      .filter((doctor) => city === "All" || doctor.city === city)
      .filter((doctor) => specialty === "All" || doctor.specialty === specialty)
      .filter((doctor) => {
        if (language === "All") return true;
        const map = { English: "EN", Albanian: "AL", Bosnian: "BS", Croatian: "HR", Serbian: "SR", Turkish: "TR" };
        return doctor.languages.includes(map[language]);
      })
      .filter((doctor) => appointmentType === "All" || doctor.appointmentType.includes(appointmentType))
      .filter((doctor) => gender === "All" || doctor.gender === gender)
      .filter((doctor) => insurance === "All" || doctor.insurance === insurance)
      .filter((doctor) => {
        const q = query.toLowerCase().trim();
        if (!q) return true;
        return [doctor.name, doctor.specialty, doctor.country, doctor.city, doctor.clinic, doctor.about].join(" ").toLowerCase().includes(q);
      })
      .sort((a, b) => Number(b.sponsored) - Number(a.sponsored) || b.rating - a.rating);
  }, [dbDoctors, query, country, city, specialty, language, appointmentType, gender, insurance]);

  return (
    <main>
      <Header />

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[1fr_.8fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            <ShieldCheck size={16} /> Verified healthcare marketplace for the Balkans
          </div>
          <h1 className="text-5xl font-black leading-none tracking-tight text-slate-950 md:text-7xl">
            Find trusted healthcare professionals across the Balkans.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            MedBalkan helps patients search doctors, psychologists, dietitians, clinics and hospitals by country, city, specialty, language, appointment type and patient reviews.
          </p>

          <div className="card mt-8 p-3 shadow-2xl shadow-slate-200/70">
            <div className="grid gap-3 md:grid-cols-[1.3fr_.9fr_.9fr]">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                <Search className="text-slate-400" size={20} />
                <input className="w-full bg-transparent outline-none" placeholder="Doctor, symptom, clinic..." value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              <FilterBox icon={Stethoscope} value={specialty} onChange={setSpecialty} options={specialties} />
              <FilterBox icon={MapPin} value={country} onChange={setCountry} options={countries} />
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-5">
              <FilterBox icon={Building2} value={city} onChange={setCity} options={cities} />
              <FilterBox icon={Languages} value={language} onChange={setLanguage} options={languages} />
              <FilterBox icon={Video} value={appointmentType} onChange={setAppointmentType} options={appointmentTypes} />
              <FilterBox icon={VenusAndMars} value={gender} onChange={setGender} options={genders} />
              <FilterBox icon={CreditCard} value={insurance} onChange={setInsurance} options={insuranceTypes} />
            </div>
          </div>
        </div>

        <div className="card p-6 shadow-2xl shadow-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-black">Regional healthcare network</div>
              <div className="text-sm text-slate-500">Search, booking, reviews and ad inventory</div>
            </div>
            <div className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">V3.4</div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            {platformStats.map(([value, label]) => (
              <div key={label} className="rounded-3xl bg-slate-50 p-5">
                <div className="text-3xl font-black">{value}</div>
                <div className="text-sm text-slate-500">{label}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-3xl border border-amber-100 bg-amber-50 p-5">
            <div className="flex gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-amber-700"><Eye /></div>
              <div>
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-amber-700"><Megaphone size={14} /> Contextual ad</div>
                <div className="font-black">Optika VisionPlus</div>
                <div className="text-sm text-slate-600">Shown for ophthalmology and eye-related searches.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-8">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card p-6"><Globe2 className="text-emerald-600" /><h3 className="mt-4 text-xl font-black">Multi-country search</h3><p className="mt-2 text-sm leading-6 text-slate-600">One platform for Albania, Bosnia, Croatia, Serbia, Montenegro and North Macedonia.</p></div>
          <div className="card p-6"><Star className="text-emerald-600" /><h3 className="mt-4 text-xl font-black">Verified reviews</h3><p className="mt-2 text-sm leading-6 text-slate-600">Only completed appointments can create verified reviews.</p></div>
          <div className="card p-6"><BarChart3 className="text-emerald-600" /><h3 className="mt-4 text-xl font-black">Revenue-ready model</h3><p className="mt-2 text-sm leading-6 text-slate-600">Doctor subscriptions, sponsored rankings and contextual healthcare ads.</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black">Available healthcare professionals</h2>
            <p className="text-slate-500">{filteredDoctors.length} results found with selected filters</p>
          </div>
        </div>
        <div className="grid gap-4">
          {filteredDoctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-100 bg-white px-4 py-2 text-sm font-bold text-slate-600"><HeartPulse size={16} /> What is MedBalkan?</div>
            <h2 className="text-4xl font-black tracking-tight text-slate-950">A healthcare discovery layer for the Balkan region.</h2>
            <p className="mt-5 leading-8 text-slate-600">Today, patients often search for doctors through Google Maps, social media, WhatsApp messages and scattered clinic pages. MedBalkan brings this fragmented journey into one structured platform with search, filters, reviews, booking and healthcare advertising.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["Patients", "Find doctors by city, language, specialty and reviews."],
              ["Doctors", "Build a verified profile and receive appointment requests."],
              ["Clinics", "Manage multiple doctors, visibility, reviews and leads."],
              ["Advertisers", "Reach patients through high-intent healthcare searches."],
            ].map(([title, text]) => (
              <div key={title} className="card p-6">
                <CheckCircle2 className="text-emerald-600" />
                <h3 className="mt-4 font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6">
          <h2 className="text-3xl font-black">Patient review examples</h2>
          <p className="text-slate-500">Review flow is one of the strongest trust layers of the platform.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {patientReviews.map((review) => (
            <div key={review.name} className="card p-6">
              <div className="mb-3 text-amber-500">★★★★★</div>
              <p className="leading-7 text-slate-600">“{review.text}”</p>
              <div className="mt-5 font-black">{review.name}</div>
              <div className="text-sm text-slate-500">{review.country}</div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
