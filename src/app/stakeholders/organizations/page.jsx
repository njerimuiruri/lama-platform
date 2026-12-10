"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Building2, MapPin, Search, X } from "lucide-react";
import LamaNavbar from "@/components/Navbar/navbar";
import LamaFooter from "@/components/Footer/footer";
import { ChartCard, BarRows, Tip } from "@/app/dashboard/components/charts";
import data from "../../../../data/data/organizations.json";

// Leaflet touches `window`, so the map only renders in the browser
const OrganizationsMap = dynamic(() => import("@/components/OrganizationsMap/OrganizationsMap"), {
  ssr: false,
  loading: () => <div className="h-[380px] sm:h-[460px] rounded-xl bg-gray-50 animate-pulse" />,
});

const BRAND = "#0d9c5a";
const NOT_STATED = "Not stated";
const { organizations, counties } = data;
const natureOf = (o) => o.nature ?? NOT_STATED;

const COUNTY_NAMES = counties.map((c) => c.name);
// Recorded categories first by size, "Not stated" always last
const NATURES = [...new Set(organizations.map(natureOf))].sort((a, b) => {
  if (a === NOT_STATED) return 1;
  if (b === NOT_STATED) return -1;
  return organizations.filter((o) => natureOf(o) === b).length - organizations.filter((o) => natureOf(o) === a).length;
});

function matchesSearch(o, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  return [o.name, o.county, o.nature, ...o.activities, ...o.relevance].some((t) => t?.toLowerCase().includes(q));
}

function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
        active ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-gray-900"
      }`}
    >
      {children}
    </button>
  );
}

function OrganizationCard({ org, active, onSelect }) {
  return (
    <article
      id={`org-${org.id}`}
      onClick={() => onSelect(org.id)}
      className={`flex flex-col rounded-2xl border bg-white p-5 cursor-pointer transition-all ${
        active ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-md" : "border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
          <MapPin className="w-3.5 h-3.5" />{org.county}
        </span>
        <span className={`px-2 py-0.5 rounded-full ${org.nature ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-500"}`}>{natureOf(org)}</span>
      </div>
      <h3 className="mt-3 font-bold text-gray-900 leading-snug">{org.name}</h3>

      {org.activities.length > 0 ? (
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">Activities</p>
          <ul className="space-y-1 text-sm text-gray-600 list-disc pl-4 marker:text-emerald-500">
            {org.activities.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
      ) : (
        <p className="mt-3 text-sm text-gray-400 italic">No activities recorded yet.</p>
      )}

      {org.relevance.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1.5">Relevance to LAMA</p>
          <div className="flex flex-wrap gap-1.5">
            {org.relevance.map((r) => (
              <span key={r} className="px-2 py-1 rounded-md bg-gray-50 border border-gray-100 text-xs text-gray-700">{r}</span>
            ))}
          </div>
        </div>
      )}

      {(org.funder || org.website) && (
        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          {org.funder && <span>Funder: <span className="text-gray-800">{org.funder}</span></span>}
          {org.website && (
            <a href={org.website} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-medium text-emerald-700 hover:underline">
              Website
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export default function OrganizationsPage() {
  const [county, setCounty] = useState(null);
  const [nature, setNature] = useState(null);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(null);

  const inCounty = (o) => !county || o.county === county;
  const inNature = (o) => !nature || natureOf(o) === nature;

  const filtered = useMemo(
    () => organizations.filter((o) => inCounty(o) && inNature(o) && matchesSearch(o, query)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [county, nature, query]
  );
  const visibleIds = useMemo(() => new Set(filtered.map((o) => o.id)), [filtered]);

  // Each chart counts the organizations that pass the *other* filters, and dims rows outside its own
  const countyRows = COUNTY_NAMES.map((name) => {
    const value = organizations.filter((o) => o.county === name && inNature(o) && matchesSearch(o, query)).length;
    return { key: name, label: name, value, color: BRAND, dimmed: county && county !== name, tip: <Tip title={`${name} County`} lines={[`${value} organization${value === 1 ? "" : "s"}`]} /> };
  });
  const natureRows = NATURES.map((name) => {
    const value = organizations.filter((o) => natureOf(o) === name && inCounty(o) && matchesSearch(o, query)).length;
    return { key: name, label: name, value, color: name === NOT_STATED ? "#b8bec7" : BRAND, dimmed: nature && nature !== name, tip: <Tip title={name} lines={[`${value} organization${value === 1 ? "" : "s"}`]} /> };
  });
  const chartMax = Math.max(...countyRows.map((r) => r.value), ...natureRows.map((r) => r.value), 1);

  const selectFromMap = (id) => {
    setActiveId(id);
    document.getElementById(`org-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const clearFilters = () => { setCounty(null); setNature(null); setQuery(""); };
  const hasFilters = county || nature || query;

  return (
    <>
      <LamaNavbar />
      <div className="min-h-screen bg-gray-50/50">
        <section className="py-14">
          <div className="container mx-auto px-6">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-8 bg-green-600 rounded-full" />
                <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">Organizations Involved in LAMA</h2>
              </div>
              <p className="text-gray-500 text-base mb-8 max-w-3xl">
                Community-based organizations, institutions and local committees that took part in the LAMA study across{" "}
                {COUNTY_NAMES.slice(0, -1).join(", ")} and {COUNTY_NAMES.at(-1)} counties in western Kenya.
              </p>

              {/* Headline numbers */}
              <div className="grid grid-cols-3 gap-3 mb-8 max-w-2xl">
                {[
                  { label: "Organizations", value: organizations.length },
                  { label: "Counties", value: counties.length },
                  { label: "With activities recorded", value: organizations.filter((o) => o.activities.length).length },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-gray-100 bg-white p-4">
                    <p className="text-3xl font-bold text-gray-900 tabular-nums leading-none">{s.value}</p>
                    <p className="mt-1.5 text-sm text-gray-500 leading-snug">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Filters: one row above everything they control */}
              <div className="rounded-2xl border border-gray-100 bg-white p-4 mb-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="relative sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search name or activity…"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide mr-1">County</span>
                    <Chip active={!county} onClick={() => setCounty(null)}>All</Chip>
                    {COUNTY_NAMES.map((c) => <Chip key={c} active={county === c} onClick={() => setCounty(county === c ? null : c)}>{c}</Chip>)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide mr-1">Led by</span>
                  <Chip active={!nature} onClick={() => setNature(null)}>All</Chip>
                  {NATURES.map((n) => <Chip key={n} active={nature === n} onClick={() => setNature(nature === n ? null : n)}>{n}</Chip>)}
                  {hasFilters && (
                    <button onClick={clearFilters} className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
                      <X className="w-3.5 h-3.5" />Clear filters
                    </button>
                  )}
                </div>
              </div>

              {/* Map + charts */}
              <div className="grid lg:grid-cols-3 gap-6 mb-10">
                <section className="lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900">Where the organizations are</h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Showing {filtered.length} of {organizations.length}. Hover a dot for its name, click for details.
                    </p>
                  </div>
                  <OrganizationsMap
                    organizations={organizations}
                    visibleIds={visibleIds}
                    counties={counties}
                    activeId={activeId}
                    onSelect={selectFromMap}
                  />
                  <p className="mt-3 text-xs text-gray-400">
                    Locations are known at county level only. Dots are grouped around each county headquarters and are approximate.
                  </p>
                </section>

                <div className="flex flex-col gap-6">
                  <ChartCard
                    title="Organizations per county"
                    table={{ columns: ["County", "Organizations"], rows: countyRows.map((r) => [r.label, r.value]) }}
                  >
                    <BarRows rows={countyRows} max={chartMax} format={(v) => v} />
                  </ChartCard>
                  <ChartCard
                    title="Who leads the organizations"
                    table={{ columns: ["Led by", "Organizations"], rows: natureRows.map((r) => [r.label, r.value]) }}
                  >
                    <BarRows rows={natureRows} max={chartMax} format={(v) => v} />
                  </ChartCard>
                </div>
              </div>

              {/* Cards */}
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-gray-900">All organizations</h3>
                <span className="text-sm text-gray-400">({filtered.length})</span>
              </div>
              {filtered.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center">
                  <p className="text-gray-600 font-medium">No organizations match these filters.</p>
                  <button onClick={clearFilters} className="mt-2 text-sm font-medium text-emerald-700 hover:underline">Clear filters</button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                  {filtered.map((o) => (
                    <OrganizationCard key={o.id} org={o} active={o.id === activeId} onSelect={(id) => setActiveId(activeId === id ? null : id)} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
      <LamaFooter />
    </>
  );
}
