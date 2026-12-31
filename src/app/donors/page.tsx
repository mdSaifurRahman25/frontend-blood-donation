import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BD_DISTRICTS } from "@/data/bd-locations";

export default function DistrictDirectoryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <MapPin className="size-4" />
              </span>
              64 Districts Directory
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800 md:text-5xl">
              Blood Donors by District in Bangladesh
            </h1>
            <p className="mt-3 text-sm text-zinc-500 md:text-base">
              Select your district to check available blood groups, find nearby
              donors, or broadcast an automated emergency request.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {BD_DISTRICTS.map((d) => (
              <Link
                key={d.name}
                href={`/donors/${encodeURIComponent(d.name.toLowerCase())}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-colors hover:border-rose-300 hover:bg-[#fff1f2]/40"
              >
                <div>
                  <p className="font-medium text-zinc-800">{d.name}</p>
                  <p className="text-xs text-zinc-400">
                    {d.division} · {d.upazilas.length} upazilas
                  </p>
                </div>
                <ArrowRight className="size-4 text-rose-500" />
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
