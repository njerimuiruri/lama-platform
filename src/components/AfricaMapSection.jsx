"use client";
import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import CountrySnapshotModal from './CountrySnapshotModal';
import { ArrowRight } from 'lucide-react';
import { FilterPanel, prepareProjects, sectorLabel, useProjectFilters } from './ProjectExplorer/ProjectFilters';
import { displayName, regionOf } from '@/lib/africaRegions';

const InterventionsMap = dynamic(() => import('./InterventionsMap/InterventionsMap'), {
    ssr: false,
    loading: () => <div className="h-[380px] sm:h-[480px] lg:h-[560px] rounded-xl bg-gray-100 animate-pulse" />,
});

const AfricaMapSection = ({ projects = [], mode = 'full' }) => {
    const items = useMemo(() => prepareProjects(projects), [projects]);
    const { filters, setFilter, clearFilters, filtered, options, summary } = useProjectFilters(items);
    const [openCountry, setOpenCountry] = useState(null);
    const closeSnapshot = useCallback(() => setOpenCountry(null), []);
    const countryProjects = openCountry ? filtered.filter(p => p.country === openCountry) : [];

    const showIntro = mode === 'full' || mode === 'intro-only';
    const showMap = mode === 'full' || mode === 'map-only';

    return (
        <div className="relative bg-gradient-to-b from-[#eefdf5] to-white">

            <div className="relative z-10 py-10 lg:py-12">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">

                    {showIntro && (
                        /* What is LAMA? — short mission summary */
                        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden grid lg:grid-cols-12">
                            <div className="relative h-52 sm:h-64 lg:h-auto lg:col-span-4">
                                <Image
                                    src="/images/fgd1.jpg"
                                    alt="Community members at a LAMA focus group discussion"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 1024px) 100vw, 33vw"
                                    priority
                                />
                            </div>

                            <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10">
                                <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">
                                    Our mission
                                </p>
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">What is LAMA?</h2>
                                <p className="text-gray-600 leading-relaxed mt-3 max-w-2xl">
                                    LAMA brings locally led adaptation indicators from across Africa into one place, so
                                    that community priorities shape how adaptation is measured, reported and funded.
                                </p>

                                <ol className="grid sm:grid-cols-3 gap-4 sm:gap-6 mt-6 pt-6 border-t border-gray-100">
                                    {[
                                        { title: 'The gap', text: 'Evidence on what works in locally led adaptation is still scarce.' },
                                        { title: 'The cause', text: 'No bottom-up, community-led indicators, and projects working in isolation.' },
                                        { title: 'What LAMA does', text: 'Consolidates local indicators and links them to NAPs, NDCs and the Global Goal on Adaptation.' },
                                    ].map((point, i) => (
                                        <li key={point.title}>
                                            <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-2">
                                                {i + 1}
                                            </span>
                                            <h3 className="text-sm font-semibold text-gray-900">{point.title}</h3>
                                            <p className="text-sm text-gray-500 leading-relaxed mt-1">{point.text}</p>
                                        </li>
                                    ))}
                                </ol>

                                <a
                                    href="/AboutPage"
                                    className="group inline-flex items-center gap-2 mt-6 text-sm font-semibold text-[#0d9c5a] hover:text-emerald-800"
                                >
                                    Learn more about LAMA
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </a>
                            </div>
                        </section>
                    )}

                    {showMap && (
                        <section>
                            {/* Header row — database link lives here so it is always one click away */}
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-5">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">
                                        Where the work is happening
                                    </p>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                        Africa&apos;s climate resilience map
                                    </h2>
                                    <p className="text-gray-500 mt-2 max-w-xl">
                                        Explore adaptation projects by region, country, sector and investment. Each circle shows how many
                                        projects a country has. Click it for a country snapshot.
                                    </p>
                                </div>
                                <a
                                    href="/resources/interventions-database"
                                    className="group inline-flex items-center gap-2 self-start sm:self-auto bg-[#0d9c5a] hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                                >
                                    Open project database
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </a>
                            </div>

                            <div className="grid lg:grid-cols-[270px_1fr] gap-4 sm:gap-5 items-start">
                                <FilterPanel
                                    filters={filters}
                                    setFilter={setFilter}
                                    clearFilters={clearFilters}
                                    options={options}
                                    summary={summary}
                                />
                                <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-2 sm:p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                                    <InterventionsMap
                                        items={filtered}
                                        regionCounts={options.regionCounts}
                                        selectedRegion={filters.region || null}
                                        selectedCountry={filters.country || null}
                                        onSelectRegion={(region) => setFilter('region', region)}
                                        onCountryClick={setOpenCountry}
                                    />
                                </div>
                            </div>

                            {countryProjects.length > 0 && (
                                <CountrySnapshotModal
                                    country={displayName(openCountry)}
                                    region={regionOf(openCountry)}
                                    projects={countryProjects.map(p => p.raw)}
                                    theme={filters.sector ? sectorLabel(filters.sector) : null}
                                    onClose={closeSnapshot}
                                />
                            )}
                        </section>
                    )}
                </div>
            </div>

        </div>
    );
};

export default AfricaMapSection;
