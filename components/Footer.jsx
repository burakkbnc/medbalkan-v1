import Link from "next/link";
import { HeartPulse, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-[1.2fr_.8fr_.8fr_.8fr]">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-white"><HeartPulse size={22} /></div>
            <div><div className="font-black">MedBalkan</div><div className="text-xs text-slate-500">Healthcare search network</div></div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-600">MedBalkan connects patients with doctors, psychologists, dietitians, clinics and hospitals across the Balkans through search, reviews, booking and healthcare advertising.</p>
        </div>
        <div><h4 className="font-black text-slate-950">Platform</h4><div className="mt-4 grid gap-3 text-sm text-slate-600"><Link href="/">Find doctors</Link><Link href="/admin">Clinic dashboard</Link><span>Reviews</span><span>Healthcare ads</span></div></div>
        <div><h4 className="font-black text-slate-950">Countries</h4><div className="mt-4 grid gap-3 text-sm text-slate-600"><span>Albania</span><span>Bosnia</span><span>Croatia</span><span>Serbia</span></div></div>
        <div><h4 className="font-black text-slate-950">Contact</h4><div className="mt-4 grid gap-3 text-sm text-slate-600"><span className="flex items-center gap-2"><Mail size={16} /> hello@medbalkan.demo</span><span className="flex items-center gap-2"><MapPin size={16} /> Balkans</span></div></div>
      </div>
      <div className="border-t border-slate-100 px-6 py-5 text-center text-xs text-slate-500">© 2026 MedBalkan. Investor-ready MVP demo.</div>
    </footer>
  );
}
