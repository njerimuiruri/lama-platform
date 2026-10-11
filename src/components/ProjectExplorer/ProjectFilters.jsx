'use client';
import { useEffect, useMemo, useState } from 'react';
import { Banknote, ChevronDown, FolderOpen, Globe, PlayCircle, Search, X } from 'lucide-react';
import { formatMoney } from '@/lib/formatMoney';
import { amountOf, cleanValue, fundersOf, startYear } from '@/lib/projectData';
import { REGIONS, COUNTRY_REGION, displayName, regionOf, toAtlasName } from '@/lib/africaRegions';

const STATUS_ONGOING = 'Under Implementation';

// Short sector names for the filter and labels
export const SECTOR_LABELS = {
    'Multi Sector': 'Multi-sector',
    'Infrastructure and Human Settlement': 'Infrastructure',
    'Agriculture and Food Security': 'Agriculture',
    'Ecosystems and Biodiversity': 'Ecosystems',
    'Water': 'Water',
    'Poverty and Livelihoods': 'Livelihoods',
    'Health': 'Health',
};
export const sectorLabel = (sector) => SECTOR_LABELS[sector] ?? sector;

/** One clean record per project, keeping the original row as `raw`. */
export function prepareProjects(projects) {
    return projects.map((p, i) => {
        const country = toAtlasName(p.Country);
        return {
            id: i,
            raw: p,
            title: p['Adaptation Interventions'],
            country,
            countryLabel: displayName(country),
            region: regionOf(country),
            sector: cleanValue(p['Thematic Area(s)']) ?? 'Other',
            funders: fundersOf(p),
            funder: cleanValue(p.Funders),
            instrument: cleanValue(p.Instruments),
            amount: amountOf(p),
            period: cleanValue(p.Period),
            start: startYear(p),
            status: p['Implementation Status'] === STATUS_ONGOING ? 'Ongoing' : 'Approved',
            lat: parseFloat(p.Latitude),
            lng: parseFloat(p.Longitude),
        };
    });
}

export const EMPTY_FILTERS = { search: '', region: '', country: '', sector: '', funder: '', status: '' };

const MATCHERS = {
    search: (p, q) => [p.title, p.countryLabel, p.funder ?? ''].some(v => v.toLowerCase().includes(q.trim().toLowerCase())),
    region: (p, v) => p.region === v,
    country: (p, v) => p.country === v,
    sector: (p, v) => p.sector === v,
    funder: (p, v) => p.funders.includes(v),
    status: (p, v) => p.status === v,
};

function countBy(items, valuesOf) {
    const counts = {};
    items.forEach(p => [].concat(valuesOf(p)).forEach(v => { if (v) counts[v] = (counts[v] || 0) + 1; }));
    return counts;
}

/** Filter state, the filtered projects, per-option counts and headline numbers. */
export function useProjectFilters(items) {
    const [filters, setFilters] = useState(EMPTY_FILTERS);

    // Apply every active filter except `skip`, so each dropdown can count its own options
    const applyFilters = (skip) => items.filter(p =>
        Object.entries(filters).every(([key, value]) => key === skip || !value.trim() || MATCHERS[key](p, value)));

    const filtered = useMemo(() => applyFilters(), [items, filters]); // eslint-disable-line react-hooks/exhaustive-deps

    const options = useMemo(() => {
        const make = (key, valuesOf, labelOf = v => v) => {
            const counts = countBy(applyFilters(key), valuesOf);
            return Object.keys(countBy(items, valuesOf)).map(value => ({ value, label: labelOf(value), count: counts[value] || 0 }));
        };
        const byLabel = (a, b) => a.label.localeCompare(b.label);
        const byCount = (a, b) => b.count - a.count || byLabel(a, b);
        const regionCounts = countBy(applyFilters('region'), p => p.region);
        return {
            region: REGIONS.map(r => ({ value: r.key, label: r.key, count: regionCounts[r.key] || 0 })),
            regionCounts,
            country: make('country', p => p.country, displayName)
                .filter(o => !filters.region || COUNTRY_REGION[o.value] === filters.region)
                .sort(byLabel),
            sector: make('sector', p => p.sector, sectorLabel).sort(byCount),
            funder: make('funder', p => p.funders).sort(byCount),
            status: make('status', p => p.status).sort(byCount),
        };
    }, [items, filters]); // eslint-disable-line react-hooks/exhaustive-deps

    const summary = useMemo(() => ({
        projects: filtered.length,
        countries: new Set(filtered.map(p => p.country)).size,
        amount: filtered.reduce((s, p) => s + p.amount, 0),
        ongoing: filtered.filter(p => p.status === 'Ongoing').length,
    }), [filtered]);

    const setFilter = (key, value) => setFilters(f => {
        const next = { ...f, [key]: value ?? '' };
        // A country outside the newly chosen region no longer makes sense
        if (key === 'region' && value && f.country && COUNTRY_REGION[f.country] !== value) next.country = '';
        return next;
    });
    const clearFilters = () => setFilters(EMPTY_FILTERS);

    return { filters, setFilter, clearFilters, filtered, options, summary };
}

/* Collapsible group in the filter panel; folded on phones so the map stays in view */
function FilterGroup({ title, children }) {
    const [open, setOpen] = useState(true);
    useEffect(() => {
        if (!window.matchMedia('(min-width: 1024px)').matches) setOpen(false);
    }, []);
    return (
        <div className="border-t border-gray-100 pt-4">
            <button onClick={() => setOpen(o => !o)} className="flex w-full items-center justify-between text-left" aria-expanded={open}>
                <span className="text-sm font-bold text-gray-900">{title}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && <div className="mt-3 space-y-3">{children}</div>}
        </div>
    );
}

/* Labelled dropdown; options are { value, label, count } */
function FilterSelect({ label, value, onChange, options, allLabel }) {
    return (
        <label className="block">
            <span className="block text-xs font-medium text-gray-500 mb-1">{label}</span>
            <span className="relative block">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={`w-full h-10 appearance-none rounded-lg border bg-white pl-3 pr-9 text-sm cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 ${value ? 'border-emerald-500 text-gray-900 font-medium' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                    <option value="">{allLabel}</option>
                    {options.map(o => (
                        <option key={o.value} value={o.value} disabled={!o.count}>{o.label} ({o.count})</option>
                    ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </span>
        </label>
    );
}

/** The UNFCCC-style panel: headline numbers, optional search, then Location and Project filters. */
export function FilterPanel({ filters, setFilter, clearFilters, options, summary, showSearch = false, className = '' }) {
    const stats = [
        { icon: FolderOpen, value: summary.projects, label: summary.projects === 1 ? 'Project' : 'Projects' },
        { icon: Globe, value: summary.countries, label: summary.countries === 1 ? 'Country' : 'Countries' },
        { icon: Banknote, value: formatMoney(summary.amount), label: 'Invested' },
        { icon: PlayCircle, value: summary.ongoing, label: 'Ongoing' },
    ];
    const chips = [
        filters.search && { key: 'search', label: `“${filters.search}”` },
        filters.region && { key: 'region', label: filters.region },
        filters.country && { key: 'country', label: displayName(filters.country) },
        filters.sector && { key: 'sector', label: sectorLabel(filters.sector) },
        filters.funder && { key: 'funder', label: filters.funder },
        filters.status && { key: 'status', label: filters.status },
    ].filter(Boolean);

    return (
        <aside className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>
            <div className="grid grid-cols-2 gap-2">
                {stats.map(({ icon: Icon, value, label }) => (
                    <div key={label} className="rounded-xl border border-gray-200 px-3 py-2.5">
                        <Icon className="w-4 h-4 text-[#0d9c5a]" />
                        <p className="mt-1.5 text-lg font-bold text-gray-900 tabular-nums leading-none">{value}</p>
                        <p className="mt-1 text-xs text-gray-500">{label}</p>
                    </div>
                ))}
            </div>

            {showSearch && (
                <label className="relative block mt-4">
                    <span className="sr-only">Search projects</span>
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        value={filters.search}
                        onChange={(e) => setFilter('search', e.target.value)}
                        placeholder="Search title, country or funder"
                        className="w-full h-10 rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                </label>
            )}

            <div className="mt-4 space-y-4">
                <FilterGroup title="Location">
                    <FilterSelect label="Region" value={filters.region} onChange={(v) => setFilter('region', v)} options={options.region} allLabel="All regions" />
                    <FilterSelect label="Country" value={filters.country} onChange={(v) => setFilter('country', v)} options={options.country} allLabel="All countries" />
                </FilterGroup>
                <FilterGroup title="Project">
                    <FilterSelect label="Sector" value={filters.sector} onChange={(v) => setFilter('sector', v)} options={options.sector} allLabel="All sectors" />
                    <FilterSelect label="Funder" value={filters.funder} onChange={(v) => setFilter('funder', v)} options={options.funder} allLabel="All funders" />
                    <FilterSelect label="Status" value={filters.status} onChange={(v) => setFilter('status', v)} options={options.status} allLabel="Any status" />
                </FilterGroup>
            </div>

            {chips.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-wrap gap-1.5">
                        {chips.map(chip => (
                            <button
                                key={chip.key}
                                onClick={() => setFilter(chip.key, '')}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                                aria-label={`Remove filter ${chip.label}`}
                            >
                                {chip.label} <X className="w-3 h-3" />
                            </button>
                        ))}
                    </div>
                    <button onClick={clearFilters} className="mt-3 text-xs font-semibold text-gray-500 hover:text-gray-900 underline underline-offset-2">
                        Clear all filters
                    </button>
                </div>
            )}
        </aside>
    );
}
