// Kenya household survey results shown on the interactive dashboard.
// Figures come from kenyaData.json, built from LAMA DATA_05.10.2026.xlsx by
// scripts/kenya-survey/aggregate-kenya.js (554 households in Kisumu, Vihiga and Nandi).
import data from './kenyaData.json';

export const RESPONDENTS = data.meta.respondents;
export const UNITS = data.meta.units;

// Colours validated with the dataviz palette checker (light surface):
// gender pair passes all checks; age and county trios pass CVD all-pairs, but some
// sit below 3:1 contrast, so every bar also carries a visible value label + table view.
const COLORS = {
    Female: '#2a78d6', Male: '#eb6834',
    Adults: '#4a3aa7', Elderly: '#eda100', Youth: '#e87ba4',
    Kisumu: '#6250d6', Vihiga: '#eb6834', Nandi: '#1baf7a',
};

export const GROUPINGS = Object.fromEntries(Object.entries(data.groupings).map(([key, g]) => [key, {
    label: g.label,
    // `phrase` reads naturally inside a sentence: "Women are…", "People in Nandi are…"
    groups: g.groups.map(group => ({ ...group, color: COLORS[group.key], phrase: key === 'county' ? `People in ${group.label}` : group.label })),
}]));

// Single-series bars use the brand green; ordered categories use validated green ramps
export const BRAND = '#0d9c5a';
export const ORDINAL_3 = ['#10b981', '#047857', '#064e3b'];
export const ORDINAL_4 = ['#4fc995', '#16a372', '#0b7a53', '#07523a'];

/* ── Land, farming, priorities, impacts, climate information ──── */
export const { landOwnership, landSize, landSizeBands, farming, prioritySectors, climateImpacts, climateInfoAccess, infoFrequency } = data;

export const farmingTypes = [
    { key: 'Subsistence', label: 'Food for the household' },
    { key: 'Both', label: 'Food and some for sale' },
    { key: 'Commercial', label: 'Mainly for sale' },
];
export const infoFrequencyLevels = ['Never', 'Rarely', 'Sometimes', 'Always'];

/* ── Harvest, market distance, vulnerability, barriers ────────── */
export const { harvest, market, vulnerability, barriers } = data;

/* ── Derived figures ──────────────────────────────────────────── */
const sum = (values) => values.reduce((a, b) => a + b, 0);

export const overall = {
    landOwnersPct: (landOwnership.overall.owns / RESPONDENTS) * 100,
    owners: landOwnership.overall.owns,
    subsistencePct: (farming.overall.Subsistence / RESPONDENTS) * 100,
    climateInfoPct: climateInfoAccess.overall,
};

// Share of a group's mentions that went to each item (multi-select questions)
export function mentionShares(items, groupKeys) {
    const totals = Object.fromEntries(groupKeys.map(k => [k, sum(items.map(i => i[k]))]));
    const grandTotal = sum(items.map(i => sum(groupKeys.map(k => i[k]))));
    return {
        totals,
        grandTotal,
        rows: items.map(item => {
            const count = sum(groupKeys.map(k => item[k]));
            return {
                label: item.label,
                count,
                share: (count / grandTotal) * 100,
                byGroup: Object.fromEntries(groupKeys.map(k => [k, { count: item[k], share: (item[k] / totals[k]) * 100 }])),
            };
        }),
    };
}
