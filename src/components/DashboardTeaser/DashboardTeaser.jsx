'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, CloudRain, HeartHandshake, ShieldAlert, Store } from 'lucide-react';
import { PictogramRows, Waffle } from '@/app/dashboard/components/charts';
import {
    RESPONDENTS, GROUPINGS, UNITS, BRAND, harvest, vulnerability, barriers, climateInfoAccess,
} from '@/app/dashboard/surveyData';
import beninData from '@/app/dashboard/benin/beninData.json';

const DASHBOARD = '/dashboard/sitedashboard';
const share = (n) => (n / RESPONDENTS) * 100;
const bags = (kg) => Math.round((kg / UNITS.bagKg) * 2) / 2;

// Short labels so the small card's bars stay readable
const SHORT_BARRIERS = {
    'Lack of information': 'Lack of information',
    'Lack of money': 'Lack of money',
    'No leadership opportunities': 'Few leadership roles',
    'Cultural barriers': 'Cultural barriers',
};

/* Mini horizontal bars on a 0–100% scale — label, bar, value */
function MiniBars({ rows }) {
    return (
        <ul className="space-y-2">
            {rows.map(r => (
                <li key={r.label} className="grid grid-cols-[7.5rem_1fr_2.25rem] items-center gap-2 text-xs">
                    <span className="text-gray-600 truncate">{r.label}</span>
                    <span className="h-2.5 rounded-r bg-gray-100">
                        <span className="block h-full rounded-r" style={{ width: `${r.value}%`, backgroundColor: r.color ?? BRAND }} />
                    </span>
                    <span className="text-right font-semibold text-gray-900 tabular-nums">{Math.round(r.value)}%</span>
                </li>
            ))}
        </ul>
    );
}

function TeaserCard({ href, icon: Icon, topic, stat, statLabel, note, children }) {
    return (
        <Link
            href={href}
            className="group flex flex-col rounded-2xl border border-gray-200/80 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5"
        >
            <p className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <span className="flex w-7 h-7 items-center justify-center rounded-lg bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                </span>
                {topic}
            </p>
            <p className="mt-4 text-3xl font-bold text-gray-900 leading-none tabular-nums">{stat}</p>
            <p className="mt-1.5 text-sm text-gray-600 leading-snug">{statLabel}</p>
            <div className="mt-5">{children}</div>
            {note && <p className="mt-3 text-[11px] text-gray-400 leading-snug">{note}</p>}
            <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d9c5a]">
                See the full results
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
        </Link>
    );
}

/* Home-page glimpse of the interactive survey dashboard */
export default function DashboardTeaser() {
    const gender = GROUPINGS.gender.groups;
    const counties = [...GROUPINGS.county.groups].sort((a, b) => climateInfoAccess[b.key] - climateInfoAccess[a.key]);
    const lowest = counties[counties.length - 1];
    const highest = counties[0];
    const consulted = vulnerability.consulted.overall;
    const [topBarrier] = barriers.participation;
    const food = harvest.groups.overall;

    return (
        <section className="py-12 lg:py-16 bg-gradient-to-b from-[#f3fbf7] to-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">Household survey findings</p>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">What communities told us</h2>
                        <p className="text-gray-500 mt-2 max-w-2xl">
                            Between March and June 2025 we surveyed {RESPONDENTS} households in Kisumu, Vihiga and Nandi counties, Kenya
                            (and {beninData.meta.respondents} in Glazoué, Benin). Four results stand out. The dashboard breaks each one down by
                            gender, age and county.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 flex-shrink-0">
                        <Link
                            href={DASHBOARD}
                            className="group inline-flex items-center gap-2 rounded-lg bg-[#0d9c5a] hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
                        >
                            Open the dashboard
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href="/dashboard/benin"
                            className="inline-flex items-center rounded-lg border border-gray-200 bg-white hover:border-emerald-300 hover:text-emerald-700 text-gray-700 px-4 py-2.5 text-sm font-semibold transition-colors"
                        >
                            Benin results
                        </Link>
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    <TeaserCard
                        href={`${DASHBOARD}#vulnerability`}
                        icon={HeartHandshake}
                        topic="Having a say"
                        stat={`${Math.round(share(consulted.No))}%`}
                        statLabel="have never been consulted in climate adaptation planning for their community"
                        note={`${consulted.No} of ${RESPONDENTS} households. Each square is 1 in 100.`}
                    >
                        <Waffle
                            label="Consulted in adaptation planning"
                            segments={[
                                { key: 'yes', label: 'Consulted, fully or partly', value: share(consulted.Yes + consulted.Partially), color: BRAND },
                                { key: 'no', label: 'Never consulted', value: share(consulted.No), color: '#d4d4d0' },
                            ]}
                        />
                    </TeaserCard>

                    <TeaserCard
                        href={`${DASHBOARD}#barriers`}
                        icon={ShieldAlert}
                        topic="Barriers"
                        stat={`${Math.round(share(topBarrier.overall))}%`}
                        statLabel="say lack of information keeps marginalised groups out of adaptation programmes"
                        note="People could name more than one barrier."
                    >
                        <MiniBars rows={barriers.participation.filter(b => b.label !== 'Other').map(b => ({ label: SHORT_BARRIERS[b.label] ?? b.label, value: share(b.overall) }))} />
                    </TeaserCard>

                    <TeaserCard
                        href={`${DASHBOARD}#climate-info`}
                        icon={CloudRain}
                        topic="Climate information"
                        stat={`${Math.round(climateInfoAccess.overall)}%`}
                        statLabel="use climate information services such as early warnings, seed advice and market prices"
                        note={`Only ${Math.round(climateInfoAccess[lowest.key])}% in ${lowest.label}, compared with ${Math.round(climateInfoAccess[highest.key])}% in ${highest.label}.`}
                    >
                        <MiniBars rows={counties.map(c => ({ label: c.label, value: climateInfoAccess[c.key], color: c.color }))} />
                    </TeaserCard>

                    <TeaserCard
                        href={`${DASHBOARD}#harvest-markets`}
                        icon={Store}
                        topic="Harvests"
                        stat={`${Math.round(food.medianKg)} kg`}
                        statLabel={`a typical household's yearly food-crop harvest, about ${bags(food.medianKg)} bags of ${UNITS.bagKg} kg`}
                        note={`Middle value of ${food.base} households that reported a harvest of maize, beans or other food crops.`}
                    >
                        <PictogramRows
                            rows={gender.map(g => ({
                                key: `teaser-${g.key}`,
                                label: g.label,
                                value: bags(harvest.groups[g.key].medianKg),
                                caption: `${bags(harvest.groups[g.key].medianKg)} bags`,
                                color: g.color,
                            }))}
                        />
                    </TeaserCard>
                </div>

                <p className="mt-5 text-xs text-gray-400">
                    Source: LAMA household survey, Kenya, March–June 2025 ({RESPONDENTS} households). Percentages are shares of all households surveyed unless stated.
                </p>
            </div>
        </section>
    );
}
