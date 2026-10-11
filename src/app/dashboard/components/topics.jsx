'use client';
import React from 'react';
import { ChevronDown, Lightbulb, Quote } from 'lucide-react';
import { ChartCard, Legend, BarRows, GroupedBarRows, StackedRows, PictogramRows, Waffle, Tip } from './charts';
import {
    RESPONDENTS, GROUPINGS, UNITS, BRAND, ORDINAL_3, ORDINAL_4, overall,
    landOwnership, landSize, landSizeBands, farming, farmingTypes,
    prioritySectors, climateImpacts, mentionShares, climateInfoAccess, infoFrequency, infoFrequencyLevels,
    harvest, market, vulnerability, barriers,
} from '../surveyData';

const pct = (v) => `${Math.round(v)}%`;
const pct1 = (v) => `${v.toFixed(1)}%`;
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// "Women and men", "People in Kisumu, people in Vihiga and people in Nandi"
const listPhrases = (groups) => {
    const names = groups.map((g, i) => (i === 0 ? g.phrase : lower(g.phrase)));
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
};

// "Youth are least likely to …" style comparison between the highest and lowest group
function compareSentence(values, action) {
    const sorted = [...values].sort((a, b) => a.value - b.value);
    const lo = sorted[0];
    const hi = sorted[sorted.length - 1];
    if (hi.value - lo.value < 3) {
        return `${listPhrases(values)} ${action} at almost the same rate (${values.map(v => pct(v.value)).join(' vs ')}).`;
    }
    return `${lo.phrase} are least likely to ${action}: ${pct(lo.value)}, compared with ${pct(hi.value)} of ${lower(hi.phrase)}.`;
}

/* ─────────────────────────────────────────────
   Shared layout pieces
───────────────────────────────────────────── */
export function KeyFinding({ stat, statLabel, finding, detail }) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-4 sm:px-6 sm:py-5 grid sm:grid-cols-[auto_1fr] gap-3 sm:gap-6 items-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div>
                <p className="text-4xl font-bold leading-none text-emerald-700 tabular-nums">{stat}</p>
                <p className="text-xs text-gray-500 mt-1.5 max-w-[11rem]">{statLabel}</p>
            </div>
            <div className="sm:border-l sm:border-gray-100 sm:pl-6">
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 mb-1">Key finding</p>
                <p className="text-base sm:text-lg font-semibold leading-snug text-gray-900">{finding}</p>
                {detail && <p className="text-sm text-gray-500 mt-1">{detail}</p>}
            </div>
        </div>
    );
}

export function Takeaway({ children }) {
    return (
        <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
            <Lightbulb className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
                <p className="text-sm font-semibold text-gray-900">What this means</p>
                <p className="text-sm text-gray-700 leading-relaxed mt-1">{children}</p>
            </div>
        </div>
    );
}

function groupLegend(groups, highlight, onHighlight) {
    return (
        <Legend
            items={groups.map(g => ({ key: g.key, label: g.label, color: g.color, sub: `n=${g.n}` }))}
            highlight={highlight}
            onHighlight={onHighlight}
        />
    );
}

/* ─────────────────────────────────────────────
   Land ownership
───────────────────────────────────────────── */
export function LandTopic({ grouping, highlight, onHighlight }) {
    const groups = GROUPINGS[grouping].groups;
    const rates = groups.map(g => {
        const { owns, total } = landOwnership[g.key];
        return { ...g, owns, total, value: (owns / total) * 100 };
    });

    const sizeRows = groups.map(g => {
        const counts = landSize[g.key];
        const owners = counts.reduce((a, b) => a + b, 0);
        return {
            key: g.key,
            label: g.label,
            sub: `${owners} landowners`,
            dimmed: highlight && highlight !== g.key,
            segments: landSizeBands.map((band, i) => ({
                key: band,
                label: band,
                value: (counts[i] / owners) * 100,
                color: ORDINAL_4[i],
                tip: <Tip title={`${g.label} · ${band}`} lines={[`${counts[i]} of ${owners} landowners`, pct1((counts[i] / owners) * 100)]} />,
            })),
        };
    });

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={pct(overall.landOwnersPct)}
                statLabel={`of the ${RESPONDENTS} people surveyed own land`}
                finding={compareSentence(rates, 'own land')}
                detail="Most landowners hold small plots of under 5 acres."
            />
            <div className="grid lg:grid-cols-2 gap-5">
                <ChartCard
                    title="Who owns land?"
                    subtitle={`Share of each ${lower(GROUPINGS[grouping].label)} that owns land`}
                    legend={groupLegend(groups, highlight, onHighlight)}
                    table={{
                        columns: ['Group', 'Own land', 'Surveyed', 'Share'],
                        rows: rates.map(r => [r.label, r.owns, r.total, pct1(r.value)]),
                    }}
                >
                    <BarRows
                        rows={rates.map(r => ({
                            key: r.key,
                            label: r.label,
                            sub: `${r.total} people`,
                            value: r.value,
                            color: r.color,
                            dimmed: highlight && highlight !== r.key,
                            tip: <Tip title={r.label} lines={[`${r.owns} of ${r.total} own land`, pct1(r.value)]} />,
                        }))}
                    />
                </ChartCard>

                <ChartCard
                    title="How much land do owners have?"
                    subtitle="Farm size among landowners"
                    legend={<Legend items={landSizeBands.map((b, i) => ({ key: b, label: b, color: ORDINAL_4[i] }))} />}
                    table={{
                        columns: ['Group', ...landSizeBands],
                        rows: sizeRows.map(r => [r.label, ...r.segments.map(s => pct1(s.value))]),
                    }}
                >
                    <StackedRows rows={sizeRows} />
                </ChartCard>
            </div>
            <Takeaway>
                Land ownership is high across the community, but young people are the most likely to be left out, and most
                farms are small. Adaptation support that assumes large or secure landholdings may miss youth and smallholders.
            </Takeaway>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Farming systems
───────────────────────────────────────────── */
export function FarmingTopic({ grouping, highlight, onHighlight }) {
    const groups = GROUPINGS[grouping].groups;
    const rows = groups.map(g => {
        const counts = farming[g.key];
        const total = farmingTypes.reduce((s, t) => s + counts[t.key], 0);
        return {
            key: g.key,
            label: g.label,
            sub: `${total} people`,
            total,
            dimmed: highlight && highlight !== g.key,
            segments: farmingTypes.map((t, i) => ({
                key: t.key,
                label: t.label,
                value: (counts[t.key] / total) * 100,
                color: ORDINAL_3[i],
                tip: <Tip title={`${g.label} · ${t.label}`} lines={[`${counts[t.key]} of ${total} people`, pct1((counts[t.key] / total) * 100)]} />,
            })),
        };
    });

    const commercial = rows.map((r, i) => ({ phrase: groups[i].phrase, value: r.segments[2].value }));
    const sorted = [...commercial].sort((a, b) => a.value - b.value);
    const lo = sorted[0];
    const hi = sorted[sorted.length - 1];
    const finding = hi.value / lo.value >= 1.8
        ? `${hi.phrase} are about twice as likely as ${lower(lo.phrase)} to farm mainly for sale (${pct(hi.value)} vs ${pct(lo.value)}).`
        : `${hi.phrase} are the most likely to farm mainly for sale (${pct(hi.value)}), ${lower(lo.phrase)} the least (${pct(lo.value)}).`;

    const totals = farmingTypes.map(t => farming.overall[t.key]);

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={pct(overall.subsistencePct)}
                statLabel="farm mainly to feed their own household"
                finding={finding}
                detail="Very few people farm mainly to sell."
            />
            <div className="grid lg:grid-cols-5 gap-5">
                <ChartCard
                    className="lg:col-span-2"
                    title="Why people farm"
                    subtitle={`All ${RESPONDENTS} people surveyed`}
                    table={{
                        columns: ['Farming type', 'People', 'Share'],
                        rows: farmingTypes.map((t, i) => [t.label, totals[i], pct1((totals[i] / RESPONDENTS) * 100)]),
                    }}
                >
                    <BarRows
                        rows={farmingTypes.map((t, i) => ({
                            key: t.key,
                            label: t.label,
                            value: (totals[i] / RESPONDENTS) * 100,
                            color: BRAND,
                            tip: <Tip title={t.label} lines={[`${totals[i]} of ${RESPONDENTS} people`, pct1((totals[i] / RESPONDENTS) * 100)]} />,
                        }))}
                    />
                </ChartCard>

                <ChartCard
                    className="lg:col-span-3"
                    title={`Farming type by ${lower(GROUPINGS[grouping].label)}`}
                    subtitle="Share of each group"
                    legend={<Legend items={farmingTypes.map((t, i) => ({ key: t.key, label: t.label, color: ORDINAL_3[i] }))} />}
                    table={{
                        columns: ['Group', ...farmingTypes.map(t => t.label)],
                        rows: rows.map(r => [r.label, ...r.segments.map(s => pct1(s.value))]),
                    }}
                >
                    <StackedRows rows={rows} />
                </ChartCard>
            </div>
            <Takeaway>
                Farming here is mostly about feeding the family. When harvests fail, households lose food first, not just
                income, so adaptation that protects household food production reaches the most people.
            </Takeaway>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Multi-select questions: priority sectors, climate impacts
───────────────────────────────────────────── */
function MentionsTopic({ items, grouping, highlight, onHighlight, statLabel, rankingTitle, compareTitle, noun, takeaway }) {
    const groups = GROUPINGS[grouping].groups;
    const keys = groups.map(g => g.key);
    const data = mentionShares(items, keys);
    const ranked = [...data.rows].sort((a, b) => b.share - a.share);
    const top = ranked[0];

    // Largest gap between groups (ignoring "Other")
    const gap = ranked
        .filter(r => r.label !== 'Other')
        .map(r => {
            const vals = groups.map(g => ({ label: g.phrase, value: r.byGroup[g.key].share }));
            const s = [...vals].sort((a, b) => a.value - b.value);
            return { row: r, lo: s[0], hi: s[s.length - 1], diff: s[s.length - 1].value - s[0].value };
        })
        .sort((a, b) => b.diff - a.diff)[0];

    const maxShare = Math.max(...ranked.flatMap(r => groups.map(g => r.byGroup[g.key].share)));

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={pct(top.share)}
                statLabel={statLabel(top.label)}
                finding={`${top.label} comes first, followed by ${lower(ranked[1].label)} and ${lower(ranked[2].label)}.`}
                detail={gap && `Biggest difference between groups: ${lower(gap.row.label)}, with ${pct(gap.hi.value)} of ${noun} from ${lower(gap.hi.label)} vs ${pct(gap.lo.value)} from ${lower(gap.lo.label)}.`}
            />
            <div className="grid lg:grid-cols-2 gap-5">
                <ChartCard
                    title={rankingTitle}
                    subtitle={`Share of all ${data.grandTotal.toLocaleString()} ${noun}`}
                    footnote={`People could name more than one, so figures are shares of all ${noun}.`}
                    table={{
                        columns: ['Item', 'Mentions', 'Share'],
                        rows: ranked.map(r => [r.label, r.count, pct1(r.share)]),
                    }}
                >
                    <BarRows
                        max={top.share * 1.05}
                        rows={ranked.map(r => ({
                            key: r.label,
                            label: r.label,
                            value: r.share,
                            color: BRAND,
                            tip: <Tip title={r.label} lines={[`${r.count} ${noun}`, `${pct1(r.share)} of all ${noun}`]} />,
                        }))}
                    />
                </ChartCard>

                <ChartCard
                    title={compareTitle}
                    subtitle={`Share of each group's ${noun}`}
                    legend={groupLegend(groups, highlight, onHighlight)}
                    table={{
                        columns: ['Item', ...groups.map(g => g.label)],
                        rows: ranked.map(r => [r.label, ...groups.map(g => pct1(r.byGroup[g.key].share))]),
                    }}
                >
                    <GroupedBarRows
                        max={maxShare * 1.2}
                        categories={ranked.map(r => ({
                            label: r.label,
                            bars: groups.map(g => ({
                                key: g.key,
                                label: g.label,
                                value: r.byGroup[g.key].share,
                                color: g.color,
                                dimmed: highlight && highlight !== g.key,
                                tip: <Tip title={`${r.label} · ${g.label}`} lines={[`${r.byGroup[g.key].count} of ${data.totals[g.key]} ${noun}`, pct1(r.byGroup[g.key].share)]} />,
                            })),
                        }))}
                    />
                </ChartCard>
            </div>
            <Takeaway>{takeaway}</Takeaway>
        </div>
    );
}

export function PriorityTopic(props) {
    return (
        <MentionsTopic
            {...props}
            items={prioritySectors}
            noun="mentions"
            statLabel={(label) => `of all priority mentions go to ${lower(label)}`}
            rankingTitle="Which sectors matter most?"
            compareTitle="Do groups prioritise differently?"
            takeaway="Communities consistently put food and water first. Adaptation plans and budgets that lead with agriculture and water security match what people say matters most to them."
        />
    );
}

export function ImpactsTopic(props) {
    return (
        <MentionsTopic
            {...props}
            items={climateImpacts}
            noun="mentions"
            statLabel={(label) => `of all impact mentions are ${lower(label)}`}
            rankingTitle="Which climate impacts do people see?"
            compareTitle="Do groups experience impacts differently?"
            takeaway="The most common impacts all hit food: lower yields, drought and unreliable rain. People experience climate change mainly through their harvests and the price of food."
        />
    );
}

/* ─────────────────────────────────────────────
   Access to climate information
───────────────────────────────────────────── */
export function ClimateInfoTopic({ grouping, highlight, onHighlight }) {
    const groups = GROUPINGS[grouping].groups;
    const access = groups.map(g => ({ ...g, value: climateInfoAccess[g.key] }));
    const freqOrder = [...infoFrequencyLevels].reverse(); // Always → Never
    const freqRows = groups.map(g => ({
        key: g.key,
        label: g.label,
        dimmed: highlight && highlight !== g.key,
        segments: freqOrder.map(level => ({
            key: level,
            label: level,
            value: infoFrequency[g.key][level],
            color: ORDINAL_4[infoFrequencyLevels.indexOf(level)],
            tip: <Tip title={`${g.label} · ${level}`} lines={[pct1(infoFrequency[g.key][level])]} />,
        })),
    }));

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={pct(overall.climateInfoPct)}
                statLabel="of people can access climate information"
                finding={compareSentence(access, 'get climate information')}
                detail="Among those with access, most receive it only sometimes."
            />
            <div className="grid lg:grid-cols-2 gap-5">
                <ChartCard
                    title="Who can access climate information?"
                    subtitle={`Share of each ${lower(GROUPINGS[grouping].label)} with access`}
                    legend={groupLegend(groups, highlight, onHighlight)}
                    table={{
                        columns: ['Group', 'Has access', 'No access'],
                        rows: access.map(a => [a.label, pct1(a.value), pct1(100 - a.value)]),
                    }}
                >
                    <BarRows
                        reference={{ value: 50, label: 'Half' }}
                        rows={access.map(a => ({
                            key: a.key,
                            label: a.label,
                            sub: `${a.n} people`,
                            value: a.value,
                            color: a.color,
                            dimmed: highlight && highlight !== a.key,
                            tip: <Tip title={a.label} lines={[`${pct1(a.value)} have access`, `${pct1(100 - a.value)} do not`]} />,
                        }))}
                    />
                </ChartCard>

                <ChartCard
                    title="How often do they get it?"
                    subtitle="Among people who have access"
                    legend={<Legend items={freqOrder.map(level => ({ key: level, label: level, color: ORDINAL_4[infoFrequencyLevels.indexOf(level)] }))} />}
                    table={{
                        columns: ['Group', ...freqOrder],
                        rows: freqRows.map(r => [r.label, ...r.segments.map(s => pct1(s.value))]),
                    }}
                >
                    <StackedRows rows={freqRows} />
                </ChartCard>
            </div>
            <Takeaway>
                Half the community is missing climate information: the early warnings and forecasts that help people plan
                planting and protect their harvests. Closing this gap, especially for youth, is one of the most direct ways to
                support adaptation.
            </Takeaway>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Shared pieces for the household-survey topics
───────────────────────────────────────────── */
const bags = (kg) => kg / UNITS.bagKg;
const bagsLabel = (kg) => {
    const b = Math.round(bags(kg) * 2) / 2; // nearest half bag
    return `${b % 1 ? b.toFixed(1) : b} ${b === 1 ? 'bag' : 'bags'}`;
};
const tonnes = (kg) => `${(kg / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} tonnes`;

// Ordered bands (harvest size, distance) as one stacked bar per group
function bandRows(groups, data, bands, highlight, unit) {
    return groups.map(g => {
        const { base, counts } = data[g.key];
        return {
            key: g.key,
            label: g.label,
            sub: `${base} ${unit}`,
            dimmed: highlight && highlight !== g.key,
            segments: bands.map((band, i) => ({
                key: band,
                label: band,
                value: (counts[i] / base) * 100,
                color: ORDINAL_4[i],
                tip: <Tip title={`${g.label} · ${band}`} lines={[`${counts[i]} of ${base} ${unit}`, pct1((counts[i] / base) * 100)]} />,
            })),
        };
    });
}

// Plain-language note on how an answer was turned into numbers
function HowWeCounted({ title, children }) {
    return (
        <details className="group rounded-2xl border border-gray-100 bg-white px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-gray-900">
                {title}
                <ChevronDown className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3 space-y-2 text-sm text-gray-600 leading-relaxed">{children}</div>
        </details>
    );
}

function MiniStat({ value, label }) {
    return (
        <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-lg font-bold text-gray-900 tabular-nums">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">{label}</p>
        </div>
    );
}

// Share of each group that ticked each option (multi-select), as grouped bars
function GroupShares({ items, groups, highlight, maxPad = 1.15 }) {
    const share = (item, g) => (item[g.key] / g.n) * 100;
    const max = Math.max(...items.flatMap(item => groups.map(g => share(item, g))));
    return (
        <GroupedBarRows
            max={max * maxPad}
            categories={items.map(item => ({
                label: item.label,
                bars: groups.map(g => ({
                    key: g.key,
                    label: g.label,
                    value: share(item, g),
                    color: g.color,
                    dimmed: highlight && highlight !== g.key,
                    tip: <Tip title={`${item.label} · ${g.label}`} lines={[`${item[g.key]} of ${g.n} people`, pct1(share(item, g))]} />,
                })),
            }))}
        />
    );
}

/* ─────────────────────────────────────────────
   Harvest and distance to market
───────────────────────────────────────────── */
export function HarvestTopic({ grouping, highlight, onHighlight }) {
    const groups = GROUPINGS[grouping].groups;
    const all = harvest.groups.overall;
    const medians = groups.map(g => ({ ...g, value: harvest.groups[g.key].medianKg }));
    const sorted = [...medians].sort((a, b) => a.value - b.value);
    const lo = sorted[0];
    const hi = sorted[sorted.length - 1];
    const finding = bags(hi.value) - bags(lo.value) >= 1
        ? `${hi.phrase} harvest the most, typically ${bagsLabel(hi.value)} a year, compared with ${bagsLabel(lo.value)} for ${lower(lo.phrase)}.`
        : `Harvests are similar across groups, typically about ${bagsLabel(all.medianKg)} a year.`;

    const farOff = market.groups.overall.counts[2] + market.groups.overall.counts[3];

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={bagsLabel(all.medianKg)}
                statLabel={`typical yearly food harvest per household (${Math.round(all.medianKg)} kg)`}
                finding={finding}
                detail={`One bag = ${UNITS.bagKg} kg. Food crops only: maize, beans, sorghum, millet, cassava, groundnuts and similar.`}
            />
            <div className="grid lg:grid-cols-5 gap-5">
                <ChartCard
                    className="lg:col-span-3"
                    title="How big is the yearly food harvest?"
                    subtitle={`Share of each group's households, by bags of food crops harvested a year`}
                    legend={<Legend items={harvest.bags.map((b, i) => ({ key: b, label: b, color: ORDINAL_4[i] }))} />}
                    footnote={`Based on the ${all.base} households that named an amount of food crops.`}
                    table={{
                        columns: ['Group', ...harvest.bags],
                        rows: groups.map(g => [g.label, ...harvest.groups[g.key].counts.map(c => pct1((c / harvest.groups[g.key].base) * 100))]),
                    }}
                >
                    <StackedRows rows={bandRows(groups, harvest.groups, harvest.bags, highlight, 'households')} />
                </ChartCard>

                <ChartCard
                    className="lg:col-span-2"
                    title="Typical harvest, in bags"
                    subtitle={`Each sack is one ${UNITS.bagKg} kg bag. Half of households harvest more, half less`}
                    table={{
                        columns: ['Group', 'Bags', 'Kg', 'Households'],
                        rows: medians.map(m => [m.label, bags(m.value).toFixed(1), Math.round(m.value), harvest.groups[m.key].base]),
                    }}
                >
                    <PictogramRows
                        rows={medians.map(m => ({
                            key: m.key,
                            label: m.label,
                            sub: `${harvest.groups[m.key].base} households`,
                            value: Math.round(bags(m.value) * 2) / 2,
                            caption: bagsLabel(m.value),
                            color: m.color,
                            dimmed: highlight && highlight !== m.key,
                            tip: <Tip title={m.label} lines={[`Typical harvest: ${bagsLabel(m.value)}`, `${Math.round(m.value)} kg a year`]} />,
                        }))}
                    />
                </ChartCard>
            </div>

            <div className="grid lg:grid-cols-5 gap-5">
                <ChartCard
                    className="lg:col-span-3"
                    title="How far is the nearest market?"
                    subtitle="Share of each group's households, by distance to the market they use"
                    legend={<Legend items={market.bands.map((b, i) => ({ key: b, label: b, color: ORDINAL_4[i] }))} />}
                    table={{
                        columns: ['Group', ...market.bands, 'Typical'],
                        rows: groups.map(g => [g.label, ...market.groups[g.key].counts.map(c => pct1((c / market.groups[g.key].base) * 100)), `${market.groups[g.key].medianKm} km`]),
                    }}
                >
                    <div className="grid grid-cols-2 gap-3 mb-5">
                        <MiniStat value={`${market.groups.overall.medianKm} km`} label="typical distance to the nearest market" />
                        <MiniStat value={pct((farOff / market.groups.overall.base) * 100)} label="of households live more than 3 km away" />
                    </div>
                    <StackedRows rows={bandRows(groups, market.groups, market.bands, highlight, 'households')} />
                </ChartCard>

                <section className="lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
                    <h3 className="font-semibold text-gray-900">Other produce</h3>
                    <p className="text-sm text-gray-500 mt-0.5">Counted separately so it doesn&apos;t distort food harvests</p>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                        <MiniStat value={harvest.cashCrops.tea.households} label={`households grow tea · typically ${tonnes(harvest.cashCrops.tea.medianKg)} a year`} />
                        <MiniStat value={harvest.cashCrops.sugarcane.households} label={`grow sugarcane · typically ${tonnes(harvest.cashCrops.sugarcane.medianKg)} a year`} />
                        <MiniStat value={harvest.milkHouseholds} label="also produce milk" />
                        <MiniStat value={harvest.notReadable} label="answers too unclear to count" />
                    </div>
                </section>
            </div>

            <HowWeCounted title="How we turned people's answers into numbers">
                <p>
                    People described their harvest in their own words, such as &ldquo;8 bags of maize&rdquo;, &ldquo;2 tonnes of tea&rdquo;,
                    &ldquo;30 koros of beans&rdquo;, so every answer was converted to kilograms the same way:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                    <li>A bag or sack is {UNITS.bagKg} kg, unless the person gave another size (e.g. &ldquo;bags of 40 kg&rdquo;).</li>
                    <li>A koro, gorogoro or tin is about {UNITS.smallMeasureKg} kg; a tonne is 1,000 kg.</li>
                    <li>Ranges use the middle value (&ldquo;3–4 bags&rdquo; → 3.5 bags). Daily and monthly amounts are multiplied up to a year.</li>
                    <li>A number with no unit (&ldquo;2&rdquo;) is read as bags, the most common answer. This applied to {harvest.assumed} households.</li>
                    <li>Tea, sugarcane and milk are kept apart from food crops. Things that can&apos;t be weighed, like banana stalks or crates of tomatoes, are left out.</li>
                </ul>
                <p>
                    Distances given in metres were converted to kilometres. A number with no unit was read as kilometres if it was 50 or less
                    (&ldquo;3&rdquo;), and as metres if larger (&ldquo;300&rdquo;). Where two markets were named, the nearer one is used.
                </p>
            </HowWeCounted>

            <Takeaway>
                Most households grow just enough to eat, usually between 1 and 5 bags of food crops a year, and many live several
                kilometres from a market. Support that raises yields and helps families store and sell their harvest would reach most of
                the community, and should be designed to reach women farmers, whose harvests are typically smaller.
            </Takeaway>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Vulnerability
───────────────────────────────────────────── */
const CONSULT_LEVELS = [
    { key: 'Yes', label: 'Consulted', color: '#0b7a53' },
    { key: 'Partially', label: 'Partly consulted', color: '#4fc995' },
    { key: 'No', label: 'Never consulted', color: '#d4d4d0' },
];

export function VulnerabilityTopic({ grouping, highlight, onHighlight }) {
    const groups = GROUPINGS[grouping].groups;
    const items = vulnerability.groups;
    const [first, second] = items;
    const never = vulnerability.consulted.overall.No;
    const share = (n) => (n / RESPONDENTS) * 100;

    const consultRows = groups.map(g => {
        const counts = vulnerability.consulted[g.key];
        return {
            key: g.key,
            label: g.label,
            sub: `${g.n} people`,
            dimmed: highlight && highlight !== g.key,
            segments: CONSULT_LEVELS.map(level => ({
                key: level.key,
                label: level.label,
                value: (counts[level.key] / g.n) * 100,
                color: level.color,
                tip: <Tip title={`${g.label} · ${level.label}`} lines={[`${counts[level.key]} of ${g.n} people`, pct1((counts[level.key] / g.n) * 100)]} />,
            })),
        };
    });
    const neverByGroup = groups.map(g => ({ ...g, value: (vulnerability.consulted[g.key].No / g.n) * 100 }));
    const leastHeard = [...neverByGroup].sort((a, b) => b.value - a.value)[0];

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={pct(share(never))}
                statLabel="have never been consulted in climate adaptation planning"
                finding={`${first.label} (${pct(share(first.overall))}) and ${lower(second.label)} (${pct(share(second.overall))}) are the largest vulnerable groups in the community.`}
                detail={`${leastHeard.phrase} are the least likely to have been consulted: ${pct(leastHeard.value)} never have been.`}
            />
            <div className="grid lg:grid-cols-2 gap-5">
                <ChartCard
                    title="Who is vulnerable?"
                    subtitle={`% of all ${RESPONDENTS} people who belong to each group`}
                    footnote={`People could belong to more than one group. Others described themselves as ${vulnerability.other
                        .filter(o => !/none/i.test(o.label)).map(o => `${lower(o.label)} (${o.count})`).join(', ')}.`}
                    table={{
                        columns: ['Group', 'People', 'Share'],
                        rows: items.map(item => [item.label, item.overall, pct1(share(item.overall))]),
                    }}
                >
                    <BarRows
                        max={share(first.overall) * 1.1}
                        rows={items.map(item => ({
                            key: item.label,
                            label: item.label,
                            value: share(item.overall),
                            color: BRAND,
                            tip: <Tip title={item.label} lines={[`${item.overall} of ${RESPONDENTS} people`, pct1(share(item.overall))]} />,
                        }))}
                    />
                </ChartCard>

                <ChartCard
                    title={`Vulnerable groups by ${lower(GROUPINGS[grouping].label)}`}
                    subtitle="% of each group who belong to each vulnerable group"
                    legend={groupLegend(groups, highlight, onHighlight)}
                    table={{
                        columns: ['Vulnerable group', ...groups.map(g => g.label)],
                        rows: items.map(item => [item.label, ...groups.map(g => pct1((item[g.key] / g.n) * 100))]),
                    }}
                >
                    <GroupShares items={items} groups={groups} highlight={highlight} />
                </ChartCard>
            </div>

            <div className="grid lg:grid-cols-5 gap-5">
                <ChartCard
                    className="lg:col-span-2"
                    title="Have people been asked?"
                    subtitle="Ever consulted in climate adaptation planning"
                    legend={<Legend items={CONSULT_LEVELS.map(l => ({ key: l.key, label: l.label, color: l.color }))} />}
                    table={{
                        columns: ['Group', ...CONSULT_LEVELS.map(l => l.label)],
                        rows: consultRows.map(r => [r.label, ...r.segments.map(s => pct1(s.value))]),
                    }}
                >
                    <div className="flex items-center gap-5 mb-5 pb-5 border-b border-gray-100">
                        <Waffle
                            label="Everyone surveyed"
                            segments={CONSULT_LEVELS.map(l => ({ ...l, value: share(vulnerability.consulted.overall[l.key]) }))}
                        />
                        <p className="text-sm text-gray-600 leading-relaxed">
                            <span className="block text-2xl font-bold text-gray-900">{Math.round(share(never))} in 100</span>
                            people have never been asked about adaptation plans for their community.
                        </p>
                    </div>
                    <StackedRows rows={consultRows} />
                </ChartCard>

                <section className="lg:col-span-3 rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                    <h3 className="font-semibold text-gray-900">In their own words</h3>
                    <p className="text-sm text-gray-500 mt-0.5">How climate change has made people more vulnerable</p>
                    <ul className="mt-4 grid sm:grid-cols-2 gap-3">
                        {vulnerability.quotes.map((q, i) => (
                            <li key={q.text} className={i === 0 ? 'sm:col-span-2 rounded-xl bg-emerald-50/70 border border-emerald-100 p-5' : 'rounded-xl bg-gray-50 p-4'}>
                                <Quote className={`text-emerald-500 ${i === 0 ? 'w-5 h-5' : 'w-4 h-4'}`} />
                                <p className={`mt-2 text-gray-800 leading-relaxed ${i === 0 ? 'text-base font-medium' : 'text-sm'}`}>{q.text}</p>
                                <p className="mt-2 text-xs font-medium text-gray-500">{q.who}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <Takeaway>
                Climate change hits hardest the people who already have the least: older people, widows and widowers, and casual
                workers. Yet most people have never been asked about adaptation plans. Bringing these groups into planning is a
                practical first step towards adaptation that works for them.
            </Takeaway>
        </div>
    );
}

/* ─────────────────────────────────────────────
   Barriers for marginalised groups
───────────────────────────────────────────── */
export function BarriersTopic({ grouping, highlight, onHighlight }) {
    const groups = GROUPINGS[grouping].groups;
    const share = (n) => (n / RESPONDENTS) * 100;
    const [top, second, third] = barriers.participation;
    const [fundingTop] = barriers.funding;

    const barrierCard = (items, title, subtitle, footnote) => (
        <ChartCard
            title={title}
            subtitle={subtitle}
            legend={groupLegend(groups, highlight, onHighlight)}
            footnote={footnote}
            table={{
                columns: ['Barrier', 'All', ...groups.map(g => g.label)],
                rows: items.map(item => [item.label, pct1(share(item.overall)), ...groups.map(g => pct1((item[g.key] / g.n) * 100))]),
            }}
        >
            <GroupShares items={items} groups={groups} highlight={highlight} maxPad={1.1} />
        </ChartCard>
    );

    return (
        <div className="space-y-5">
            <KeyFinding
                stat={pct(share(top.overall))}
                statLabel={`say ${lower(top.label)} keeps marginalised groups out of adaptation programmes`}
                finding={`${top.label} is the biggest barrier, followed by ${lower(second.label)} (${pct(share(second.overall))}) and ${lower(third.label)} (${pct(share(third.overall))}).`}
                detail={`For adaptation funding, ${pct(share(fundingTop.overall))} say people simply don't know it exists.`}
            />
            <div className="grid lg:grid-cols-2 gap-5">
                {barrierCard(
                    barriers.participation,
                    'What keeps marginalised groups out of adaptation programmes?',
                    '% of each group naming each barrier',
                    'People could name more than one barrier.',
                )}
                {barrierCard(
                    barriers.funding,
                    'What makes adaptation funding hard to reach?',
                    '% of each group naming each challenge',
                    `People could name more than one. Under "Other", ${barriers.corruptionMentions} people mentioned corruption or misuse of funds.`,
                )}
            </div>
            <Takeaway>
                The biggest barriers are information and money, not lack of interest. Sharing news of programmes and funding through
                trusted local channels, and making funding requirements simpler, would open adaptation support to many more people.
            </Takeaway>
        </div>
    );
}
