import Link from "next/link";
import {
  BadgeCheck,
  Languages,
  MapPin,
  Star,
  Video,
  Building2,
  ShieldCheck,
} from "lucide-react";

export default function DoctorCard({ doctor }) {
  return (
    <div className="card overflow-hidden p-5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-100">
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-50 via-slate-100 to-sky-50">
          {doctor.photoUrl ? (
            <img src={doctor.photoUrl} alt={doctor.name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center font-black text-slate-400">
              <span className="text-3xl">DR</span>
            </div>
          )}

          {doctor.sponsored && (
            <span className="absolute right-1 top-1 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black text-white">
              Ad
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-2xl font-black text-slate-950">{doctor.name}</h3>
            <BadgeCheck className="text-emerald-600" size={20} />
            {doctor.sponsored && (
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                Sponsored listing
              </span>
            )}
          </div>

          <div className="mt-1 font-semibold text-slate-700">{doctor.specialty}</div>

          <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin size={16} /> {doctor.city}, {doctor.country}
            </span>
            <span className="flex items-center gap-1">
              <Building2 size={16} /> {doctor.clinic}
            </span>
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">{doctor.about}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700">
              ★ {doctor.rating} · {doctor.reviews} reviews
            </span>
            <span className="flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 text-sm font-semibold text-slate-600">
              <Languages size={15} /> {doctor.languages}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 text-sm font-semibold text-slate-600">
              <Video size={15} /> {doctor.appointmentType}
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">
              From €{doctor.price}
            </span>
          </div>

          {doctor.reviewText && (
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="mb-1 flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-400">
                <Star size={14} /> Latest verified review
              </div>
              <p className="text-sm leading-6 text-slate-600">“{doctor.reviewText}”</p>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-row gap-2 md:w-40 md:flex-col md:justify-center">
          <Link href={`/doctors/${doctor.id}`} className="btn-primary flex-1 text-center text-sm md:flex-none">
            Book
          </Link>
          <Link
            href={`/doctors/${doctor.id}`}
            className="flex-1 rounded-2xl border border-slate-200 px-5 py-3 text-center text-sm font-bold transition hover:bg-slate-50 md:flex-none"
          >
            View profile
          </Link>
          <div className="hidden items-center gap-1 text-xs font-semibold text-slate-400 md:flex">
            <ShieldCheck size={14} /> Verified profile
          </div>
        </div>
      </div>
    </div>
  );
}
