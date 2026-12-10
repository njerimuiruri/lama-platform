import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import data from "../../../data/data/organizations.json";

const PAGE = "/stakeholders/organizations";

/* Home-page strip that leads to the organizations page */
export default function OrganizationsTeaser() {
  const { organizations, counties } = data;
  const perCounty = counties.map((c) => ({ ...c, count: organizations.filter((o) => o.county === c.name).length }));
  // Show unique names only (the three Climate Ward Committee Units appear once)
  const names = [...new Set(organizations.map((o) => o.name))];

  return (
    <section id="organizations" className="py-10 bg-white scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-[#f3fbf7] to-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="lg:w-2/5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">
              <Users className="w-4 h-4" />Who we worked with
            </p>
            <h2 className="text-2xl font-bold text-gray-900 leading-snug">
              {organizations.length} local organizations across {counties.length} counties
            </h2>
            <p className="text-gray-500 text-sm mt-2">
              Community groups, youth and women-led organizations, ward climate committees and partners that made the LAMA study possible.
            </p>
            <Link
              href={PAGE}
              className="group mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0d9c5a] hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              Meet the organizations
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="lg:flex-1 space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {perCounty.map((c) => (
                <Link
                  key={c.key}
                  href={PAGE}
                  className="rounded-xl bg-white border border-gray-100 px-3 py-2.5 hover:border-emerald-300 transition-colors"
                >
                  <p className="text-xl font-bold text-gray-900 tabular-nums leading-none">{c.count}</p>
                  <p className="text-xs text-gray-500 mt-1 truncate">{c.name}</p>
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {names.map((n) => (
                <span key={n} className="px-2.5 py-1 rounded-full bg-white border border-gray-100 text-xs text-gray-600">{n}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
