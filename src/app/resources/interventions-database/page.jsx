'use client';
import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight, LayoutList, Table as TableIcon } from "lucide-react";
import projectsData from "../../../../data/data/projects.json";
import LamaNavbar from "@/components/Navbar/navbar";
import PlatformSubNav from "@/components/PlatformSubNav/PlatformSubNav";
import LamaFooter from "@/components/Footer/footer";
import DataGate from "@/components/ContentGate/DataGate";
import CountrySnapshotModal from "@/components/CountrySnapshotModal";
import ProjectDetailModal from "@/components/ProjectExplorer/ProjectDetailModal";
import { FilterPanel, prepareProjects, sectorLabel, useProjectFilters } from "@/components/ProjectExplorer/ProjectFilters";
import { formatMoney } from "@/lib/formatMoney";
import { displayName, regionOf, toAtlasName } from "@/lib/africaRegions";

const InterventionsMap = dynamic(() => import("@/components/InterventionsMap/InterventionsMap"), {
    ssr: false,
    loading: () => <div className="h-[380px] sm:h-[480px] lg:h-[560px] rounded-xl bg-gray-100 animate-pulse" />,
});

const PAGE_SIZE = 10;
const PROJECTS = prepareProjects(projectsData);

const SORTS = {
    amount: { label: "Largest first", fn: (a, b) => b.amount - a.amount },
    newest: { label: "Newest first", fn: (a, b) => b.start - a.start },
    title: { label: "A–Z", fn: (a, b) => a.title.localeCompare(b.title) },
};

function StatusPill({ status }) {
    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${status === "Ongoing" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status === "Ongoing" ? "bg-emerald-500" : "bg-amber-500"}`} />
            {status}
        </span>
    );
}

function ProjectRow({ project, onHover, onOpen }) {
    const details = [project.region, sectorLabel(project.sector), project.funder && `Funded by ${project.funder}`].filter(Boolean);
    return (
        <li>
            <button
                onClick={() => onOpen(project)}
                onMouseEnter={() => onHover(project.country)}
                onMouseLeave={() => onHover(null)}
                className="group w-full text-left flex items-start justify-between gap-4 px-4 sm:px-5 py-4 hover:bg-emerald-50/40 focus-visible:bg-emerald-50/60 focus-visible:outline-none transition-colors"
            >
                <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-gray-900 leading-snug group-hover:text-emerald-800">{project.title}</span>
                    <span className="mt-1 block text-xs text-gray-500 leading-relaxed">
                        <span className="font-semibold text-gray-700">{project.countryLabel}</span>
                        {details.map(d => <span key={d}> · {d}</span>)}
                    </span>
                </span>
                <span className="flex-shrink-0 text-right space-y-1">
                    <span className="block text-sm font-semibold text-gray-900 tabular-nums">{project.amount > 0 ? formatMoney(project.amount) : "Not stated"}</span>
                    {project.period && <span className="block text-xs text-gray-500 tabular-nums">{project.period}</span>}
                    <StatusPill status={project.status} />
                </span>
            </button>
        </li>
    );
}

export default function InterventionsDatabase() {
    const { filters, setFilter, clearFilters, filtered: matched, options, summary } = useProjectFilters(PROJECTS);
    const [sort, setSort] = useState("amount");
    const [view, setView] = useState("cards");
    const [page, setPage] = useState(0);
    const [hoveredCountry, setHoveredCountry] = useState(null);
    const [openCountry, setOpenCountry] = useState(null);
    const [openProject, setOpenProject] = useState(null);
    const closeCountry = useCallback(() => setOpenCountry(null), []);
    const closeProject = useCallback(() => setOpenProject(null), []);

    // Pre-select a country when linked from elsewhere (?country=Kenya)
    useEffect(() => {
        const param = new URLSearchParams(window.location.search).get("country");
        const country = param && toAtlasName(param);
        if (country && PROJECTS.some(p => p.country === country)) setFilter("country", country);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Any filter change starts the list from the top
    useEffect(() => { setPage(0); }, [filters, sort]);

    const filtered = useMemo(() => [...matched].sort(SORTS[sort].fn), [matched, sort]);
    const pageCount = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
    const visible = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
    const projectsIn = (country) => matched.filter(p => p.country === country);
    const hasFilters = Object.values(filters).some(Boolean);

    return (
        <>
            <LamaNavbar />
            <PlatformSubNav />
            <main className="bg-gray-50/60 min-h-screen">

                {/* Header */}
                <section className="bg-white border-b border-gray-200">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-5">
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Adaptation projects across Africa</h1>
                        <p className="text-gray-500 mt-1.5 max-w-2xl">
                            Search and filter {PROJECTS.length} locally led adaptation interventions by place, sector, funder and status.
                            Each circle on the map shows how many projects a country has. Click a circle to see those projects, or click any project for its full details.
                        </p>
                    </div>
                </section>

                <section className="max-w-6xl mx-auto px-4 sm:px-6 py-5 grid lg:grid-cols-[280px_1fr] gap-5 items-start">
                    <FilterPanel
                        className="lg:sticky lg:top-24"
                        filters={filters}
                        setFilter={setFilter}
                        clearFilters={clearFilters}
                        options={options}
                        summary={summary}
                        showSearch
                    />

                    <div className="min-w-0 space-y-5">
                        {/* Map */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-2 sm:p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                            <InterventionsMap
                                items={matched}
                                regionCounts={options.regionCounts}
                                selectedRegion={filters.region || null}
                                selectedCountry={filters.country || null}
                                highlightCountry={hoveredCountry}
                                onSelectRegion={(region) => setFilter("region", region)}
                                onCountryClick={setOpenCountry}
                            />
                        </div>

                        {/* Results bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <p className="text-sm text-gray-500">
                                Showing <span className="font-bold text-gray-900">{filtered.length}</span> {filtered.length === 1 ? "project" : "projects"}
                                {hasFilters ? " that match your filters" : ""}
                            </p>
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-gray-500 flex items-center gap-2">
                                    Sort
                                    <select
                                        value={sort}
                                        onChange={(e) => setSort(e.target.value)}
                                        className="h-9 rounded-lg border border-gray-200 bg-white px-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                                    >
                                        {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
                                    </select>
                                </label>
                                <div className="inline-flex gap-1 rounded-lg bg-gray-100 p-1" role="group" aria-label="View">
                                    {[{ key: "cards", icon: LayoutList, label: "Cards" }, { key: "table", icon: TableIcon, label: "Table" }].map(({ key, icon: Icon, label }) => (
                                        <button
                                            key={key}
                                            onClick={() => setView(key)}
                                            aria-pressed={view === key}
                                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium transition-all ${view === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}
                                        >
                                            <Icon className="w-4 h-4" />{label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Projects */}
                        <DataGate variant="table" label="Interventions database" description="Register for free to browse every project in the interventions database.">
                            {filtered.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-gray-200 bg-white py-14 text-center">
                                    <p className="font-semibold text-gray-700">No projects match these filters</p>
                                    <button onClick={clearFilters} className="mt-3 text-sm font-medium text-emerald-700 hover:underline">Clear all filters</button>
                                </div>
                            ) : view === "cards" ? (
                                <ul className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 overflow-hidden">
                                    {visible.map(p => <ProjectRow key={p.id} project={p} onHover={setHoveredCountry} onOpen={setOpenProject} />)}
                                </ul>
                            ) : (
                                <div className="rounded-xl border border-gray-200 bg-white overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500">
                                                <th className="py-3 px-4 font-semibold">Project</th>
                                                <th className="py-3 px-4 font-semibold">Country</th>
                                                <th className="py-3 px-4 font-semibold">Sector</th>
                                                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                                                <th className="py-3 px-4 font-semibold">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visible.map(p => (
                                                <tr
                                                    key={p.id}
                                                    onClick={() => setOpenProject(p)}
                                                    className="border-b border-gray-50 last:border-0 align-top hover:bg-emerald-50/40 cursor-pointer"
                                                    onMouseEnter={() => setHoveredCountry(p.country)}
                                                    onMouseLeave={() => setHoveredCountry(null)}
                                                >
                                                    <td className="py-3 px-4 text-gray-900 min-w-[16rem]">
                                                        <button onClick={(e) => { e.stopPropagation(); setOpenProject(p); }} className="text-left hover:text-emerald-800 focus-visible:outline-none focus-visible:underline">
                                                            {p.title}
                                                        </button>
                                                        {p.funder && <p className="text-xs text-gray-500 mt-0.5">{p.funder}</p>}
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-700 whitespace-nowrap">{p.countryLabel}</td>
                                                    <td className="py-3 px-4 text-gray-700">{sectorLabel(p.sector)}</td>
                                                    <td className="py-3 px-4 text-gray-900 font-semibold text-right tabular-nums whitespace-nowrap">{p.amount > 0 ? formatMoney(p.amount) : "Not stated"}</td>
                                                    <td className="py-3 px-4"><StatusPill status={p.status} /></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {filtered.length > PAGE_SIZE && (
                                <div className="mt-4 flex items-center justify-between text-sm">
                                    <p className="text-gray-500 tabular-nums">
                                        {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
                                    </p>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => setPage(p => p - 1)}
                                            disabled={page === 0}
                                            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                                        >
                                            <ChevronLeft className="w-4 h-4" /> Previous
                                        </button>
                                        <button
                                            onClick={() => setPage(p => p + 1)}
                                            disabled={page >= pageCount - 1}
                                            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                                        >
                                            Next <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </DataGate>
                    </div>
                </section>
            </main>

            {openCountry && projectsIn(openCountry).length > 0 && (
                <CountrySnapshotModal
                    country={displayName(openCountry)}
                    region={regionOf(openCountry)}
                    projects={projectsIn(openCountry).map(p => p.raw)}
                    theme={filters.sector ? sectorLabel(filters.sector) : null}
                    onClose={closeCountry}
                    onShowInList={() => { setFilter("country", openCountry); setOpenCountry(null); }}
                />
            )}
            {openProject && (
                <ProjectDetailModal
                    project={openProject}
                    countryCount={projectsIn(openProject.country).length}
                    onShowCountry={() => { setOpenCountry(openProject.country); setOpenProject(null); }}
                    onClose={closeProject}
                />
            )}
            <LamaFooter />
        </>
    );
}
