"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, MapPin, Search, X } from "lucide-react";
import LamaNavbar from "@/components/Navbar/navbar";
import LamaFooter from "@/components/Footer/footer";
import { ChartCard, BarRows, Tip } from "@/app/dashboard/components/charts";
import data from "../../../../data/data/organizations.json";

// Leaflet touches `window`, so the map only renders in the browser
const OrganizationsMap = dynamic(() => import("@/components/OrganizationsMap/OrganizationsMap"), {
  ssr: false,
  loading: () => <div className="h-[320px] lg:h-[360px] rounded-xl bg-gray-50 animate-pulse" />,
});

const BRAND = "#0d9c5a";
const NOT_STATED = "Not stated";
const PREVIEW = 3; // activities shown before "Show more"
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
      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
        active ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-gray-900"
      }`}
    >
      {children}
    </button>
  );
}

function OrganizationCard({ org, active, onSelect }) {
  const [open, setOpen] = useState(false);
  const extra = Math.max(org.activities.length - PREVIEW, 0) + org.relevance.length;
  const activities = open ? org.activities : org.activities.slice(0, PREVIEW);

  return (
    <article
      id={`org-${org.id}`}
      onClick={() => onSelect(org.id)}
      className={`break-inside-avoid mb-4 rounded-xl border bg-white p-4 cursor-pointer transition-all ${
        active ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-md" : "border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-gray-900 leading-snug text-[15px]">{org.name}</h3>
        <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-semibold flex-shrink-0 mt-0.5">
          <MapPin className="w-3.5 h-3.5" />{org.county}
        </span>
      </div>
      <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[11px] ${org.nature ? "bg-emerald-50 text-emerald-800" : "bg-gray-100 text-gray-500"}`}>
        {natureOf(org)}
      </span>

      {activities.length > 0 ? (
        <ul className="mt-2.5 space-y-0.5 text-sm text-gray-600 list-disc pl-4 marker:text-emerald-500">
          {activities.map((a) => <li key={a}>{a}</li>)}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-gray-400 italic">No activities recorded yet.</p>
      )}

      {open && org.relevance.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-1">Relevance to LAMA</p>
          <div className="flex flex-wrap gap-1">
            {org.relevance.map((r) => (
              <span key={r} className="px-2 py-0.5 rounded-md bg-gray-50 border border-gray-100 text-xs text-gray-700">{r}</span>
            ))}
          </div>
        </div>
      )}

      {(org.funder || org.website) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          {org.funder && <span>Funder: <span className="text-gray-800">{org.funder}</span></span>}
          {org.website && (
            <a href={org.website} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-medium text-emerald-700 hover:underline">
              Website
            </a>
          )}
        </div>
      )}

      {extra > 0 && (
        <button
          onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
        >
          {open ? "Show less" : `Show more (${extra})`}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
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
  const tip = (title, value) => <Tip title={title} lines={[`${value} organization${value === 1 ? "" : "s"}`]} />;
  const countyRows = COUNTY_NAMES.map((name) => {
    const value = organizations.filter((o) => o.county === name && inNature(o) && matchesSearch(o, query)).length;
    return { key: name, label: name, value, color: BRAND, dimmed: county && county !== name, tip: tip(`${name} County`, value) };
  });
  const natureRows = NATURES.map((name) => {
    const value = organizations.filter((o) => natureOf(o) === name && inCounty(o) && matchesSearch(o, query)).length;
    return { key: name, label: name, value, color: name === NOT_STATED ? "#b8bec7" : BRAND, dimmed: nature && nature !== name, tip: tip(name, value) };
  });
  const chartMax = Math.max(...countyRows.map((r) => r.value), ...natureRows.map((r) => r.value), 1);

  const selectFromMap = (id) => {
    setActiveId(id);
    document.getElementById(`org-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const clearFilters = () => { setCounty(null); setNature(null); setQuery(""); };
  const hasFilters = county || nature || query;

  const stats = [
    { label: "Organizations", value: organizations.length },
    { label: "Counties", value: counties.length },
    { label: "With activities", value: organizations.filter((o) => o.activities.length).length },
  ];

  return (
    <>
      <LamaNavbar />
      <div className="bg-gray-50/50">
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Header with the headline numbers beside it */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-1 h-7 bg-green-600 rounded-full" />
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Organizations Involved in LAMA</h1>
                </div>
                <p className="text-gray-500 text-sm mt-1.5 max-w-2xl">
                  Community-based organizations, institutions and local committees that took part in the LAMA study across{" "}
                  {COUNTY_NAMES.slice(0, -1).join(", ")} and {COUNTY_NAMES.at(-1)} counties, Kenya.
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-xl border border-gray-100 bg-white px-4 py-2.5 min-w-[92px]">
                    <p className="text-2xl font-bold text-gray-900 tabular-nums leading-none">{s.value}</p>
                    <p className="mt-1 text-xs text-gray-500">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Filters: one bar above everything they control */}
            <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 mb-5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name or activity…"
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mr-1">County</span>
                <Chip active={!county} onClick={() => setCounty(null)}>All</Chip>
                {COUNTY_NAMES.map((c) => <Chip key={c} active={county === c} onClick={() => setCounty(county === c ? null : c)}>{c}</Chip>)}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mr-1">Led by</span>
                <Chip active={!nature} onClick={() => setNature(null)}>All</Chip>
                {NATURES.map((n) => <Chip key={n} active={nature === n} onClick={() => setNature(nature === n ? null : n)}>{n}</Chip>)}
              </div>
              {hasFilters && (
                <button onClick={clearFilters} className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline">
                  <X className="w-3.5 h-3.5" />Clear
                </button>
              )}
            </div>

            {/* Map + charts */}
            <div className="grid lg:grid-cols-5 gap-5 mb-6">
              <section className="lg:col-span-3 rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 mb-3">
                  <h2 className="font-semibold text-gray-900">Where they are</h2>
                  <p className="text-xs text-gray-500">Showing {filtered.length} of {organizations.length} · hover a dot for its name, click for details</p>
                </div>
                <OrganizationsMap
                  organizations={organizations}
                  visibleIds={visibleIds}
                  counties={counties}
                  activeId={activeId}
                  onSelect={selectFromMap}
                />
                <p className="mt-2 text-[11px] text-gray-400">Locations are known at county level only, so dots are approximate.</p>
              </section>

              <ChartCard
                className="lg:col-span-2"
                title="Organizations by county and leadership"
                table={{
                  columns: ["Group", "Organizations"],
                  rows: [...countyRows.map((r) => [`${r.label} County`, r.value]), ...natureRows.map((r) => [r.label, r.value])],
                }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mb-2">Per county</p>
                <BarRows rows={countyRows} max={chartMax} format={(v) => v} />
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 mt-5 mb-2">Who leads them</p>
                <BarRows rows={natureRows} max={chartMax} format={(v) => v} />
              </ChartCard>
            </div>

            {/* Cards, packed into columns so short cards leave no gaps */}
            <div className="flex items-baseline gap-2 mb-3">
              <h2 className="text-lg font-bold text-gray-900">All organizations</h2>
              <span className="text-sm text-gray-400">({filtered.length})</span>
            </div>
            {filtered.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center">
                <p className="text-gray-600 font-medium">No organizations match these filters.</p>
                <button onClick={clearFilters} className="mt-2 text-sm font-medium text-emerald-700 hover:underline">Clear filters</button>
              </div>
            ) : (
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
                {filtered.map((o) => (
                  <OrganizationCard key={o.id} org={o} active={o.id === activeId} onSelect={(id) => setActiveId(activeId === id ? null : id)} />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
      <LamaFooter />
    </>
  );
}
