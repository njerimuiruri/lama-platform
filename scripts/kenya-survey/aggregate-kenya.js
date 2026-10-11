// Summarise the Kenya household survey for the interactive dashboard.
//   node scripts/kenya-survey/aggregate-kenya.js
// Reads data/data/LAMA DATA_05.10.2026.xlsx and writes:
//   src/app/dashboard/kenyaData.json          — counts only, no personal data
//   data/data/kenya_yield_distance_review.csv — every yield / distance answer beside its conversion, for checking
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { parseYield, parseDistance, foodKg, BAG_KG, SMALL_KG } = require('./units');

const ROOT = path.resolve(__dirname, '../..');
const SOURCE = path.join(ROOT, 'data/data/LAMA DATA_05.10.2026.xlsx');
const OUT_JSON = path.join(ROOT, 'src/app/dashboard/kenyaData.json');
const OUT_REVIEW = path.join(ROOT, 'data/data/kenya_yield_distance_review.csv');

const sheet = XLSX.readFile(SOURCE).Sheets['Household survey data'];
const [header, ...rows] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

// Find a column by the start of its header (the first match is the current form version)
const col = (start) => {
    const i = header.findIndex(h => String(h).replace(/\s+/g, ' ').trim().startsWith(start));
    if (i < 0) throw new Error(`Column not found: ${start}`);
    return i;
};
const cell = (row, i) => String(row[i] ?? '').trim();
const ticked = (row, i) => cell(row, i) === '1';

const C = {
    gender: col('Gender'),
    age: col('Age bracket'),
    county: col('County'),
    landOwned: col('Land_ownership'),
    landSize: col('Land_size'),
    farming: col('Farming systems'),
    yield: col('Annual_ yield'),
    distance: col('Market_distance'),
    vulnerability: col('1. What vulnerability status do you belong to?'),
    vulnerabilityHow: col('2. How has climate change increased the vulnerabilities'),
    consulted: col('3. Have you ever been consulted in climate adaptation planning'),
    barriers: col('4. What barriers prevent marginalized groups'),
    priorities: col('1. What are the priority sectors'),
    impacts: col('2. What have been some of the observable changes'),
    infoAccess: col('1. Do you access climate adaptation information services'),
    infoFrequency: col('1 (i). If yes indicate the frequency'),
    funding: col('3 What challenges does your community face in accessing climate adaptation funding'),
};

/* ── Comparison groups ─────────────────────────────────────────── */
const GROUPINGS = {
    gender: {
        label: 'Gender',
        of: r => cell(r, C.gender),
        groups: [{ key: 'Female', label: 'Women' }, { key: 'Male', label: 'Men' }],
    },
    age: {
        label: 'Age group',
        of: r => ({ adults: 'Adults', elderly: 'Elderly', youth: 'Youth' }[cell(r, C.age).toLowerCase()]),
        groups: [{ key: 'Adults', label: 'Adults' }, { key: 'Elderly', label: 'Elderly' }, { key: 'Youth', label: 'Youth' }],
    },
    county: {
        label: 'County',
        of: r => cell(r, C.county),
        groups: [{ key: 'Kisumu', label: 'Kisumu' }, { key: 'Vihiga', label: 'Vihiga' }, { key: 'Nandi', label: 'Nandi' }],
    },
};
const GROUP_KEYS = Object.values(GROUPINGS).flatMap(g => g.groups.map(x => x.key));
const membersOf = (key) => {
    const grouping = Object.values(GROUPINGS).find(g => g.groups.some(x => x.key === key));
    return rows.filter(r => grouping.of(r) === key);
};
const SUBSETS = Object.fromEntries([['overall', rows], ...GROUP_KEYS.map(k => [k, membersOf(k)])]);
const forEachGroup = (fn) => Object.fromEntries(Object.entries(SUBSETS).map(([k, subset]) => [k, fn(subset, k)]));

for (const g of Object.values(GROUPINGS)) {
    const counted = g.groups.reduce((s, x) => s + SUBSETS[x.key].length, 0);
    if (counted !== rows.length) throw new Error(`${g.label}: ${counted} of ${rows.length} respondents assigned to a group`);
}

const count = (subset, test) => subset.filter(test).length;
const pct = (n, base) => (base ? Math.round((n / base) * 1000) / 10 : 0);
const median = (values) => {
    if (!values.length) return null;
    const s = [...values].sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

// Multi-select question: the 0/1 columns that follow its header, as { label, overall, Female, … }
function multiSelect(questionCol, labels) {
    return Object.entries(labels)
        .map(([option, label]) => {
            const i = header.findIndex((h, idx) => idx > questionCol && idx < questionCol + 16 && String(h).trim().endsWith(option));
            if (i < 0) throw new Error(`Option not found: ${option}`);
            return { label, ...forEachGroup(subset => count(subset, r => ticked(r, i))) };
        });
}

/* ── Topics already on the dashboard (rebuilt so County works too) ── */
const LAND_BANDS = { 'Below 1acre': 'Under 1 acre', '1 to 5acres': '1–5 acres', '6 to 10acres': '6–10 acres', '11 to 15acres': '11–15 acres' };

const landOwnership = forEachGroup(s => ({ owns: count(s, r => cell(r, C.landOwned) === 'Yes'), total: s.length }));
const landSize = forEachGroup(s => Object.keys(LAND_BANDS).map(band => count(s, r => cell(r, C.landSize) === band)));
const farming = forEachGroup(s => Object.fromEntries(['Subsistence', 'Both', 'Commercial'].map(t => [t, count(s, r => cell(r, C.farming) === t)])));

// Priority sectors sit in their own columns directly after the question
const PRIORITY_LABELS = ['Agriculture', 'Water security', 'Forestry', 'Health', 'Energy', 'Climate Governance', 'Others'];
const prioritySectors = PRIORITY_LABELS.map(option => {
    const i = header.findIndex((h, idx) => idx > C.priorities && idx < C.priorities + 9 && String(h).trim() === option);
    return { label: { 'Climate Governance': 'Climate governance', Others: 'Other' }[option] ?? option, ...forEachGroup(s => count(s, r => ticked(r, i))) };
});

const climateImpacts = multiSelect(C.impacts, {
    'Reduced crop yields': 'Reduced crop yields',
    'Prolonged drought': 'Prolonged drought',
    'Change in rainfall patterns': 'Changing rainfall patterns',
    'Higher food prices': 'Higher food prices',
    'Reduced productivity': 'Reduced productivity',
    'Flooding': 'Flooding',
    'Damaged infrastructure': 'Damaged infrastructure',
    'Increased heatwaves': 'More heatwaves',
    'Rivers drying up': 'Rivers drying up',
    'Livestock death': 'Livestock deaths',
    'Mass displacement': 'Displacement',
    'Others': 'Other',
});

const climateInfoAccess = forEachGroup(s => pct(count(s, r => cell(r, C.infoAccess) === 'Yes'), s.length));
const infoFrequency = forEachGroup(s => {
    const withAccess = s.filter(r => cell(r, C.infoAccess) === 'Yes');
    return Object.fromEntries(['Always', 'Sometimes', 'Rarely', 'Never'].map(level => [level, pct(count(withAccess, r => cell(r, C.infoFrequency) === level), withAccess.length)]));
});

/* ── Harvest (Annual_ yield) ───────────────────────────────────── */
const parsedYield = rows.map(r => parseYield(r[C.yield]));
const parsedDistance = rows.map(r => parseDistance(r[C.distance]));
const indexOf = new Map(rows.map((r, i) => [r, i]));

const HARVEST_BANDS = ['Less than 1 bag', '1–5 bags', '6–10 bags', 'More than 10 bags'];
const harvestBand = (kg) => {
    const bags = kg / BAG_KG;
    if (bags < 1) return 0;
    if (bags <= 5) return 1;
    if (bags <= 10) return 2;
    return 3;
};

const harvest = {
    bags: HARVEST_BANDS,
    groups: forEachGroup(s => {
        const kgs = s.map(r => foodKg(parsedYield[indexOf.get(r)])).filter(kg => kg > 0);
        const counts = [0, 0, 0, 0];
        kgs.forEach(kg => counts[harvestBand(kg)]++);
        return { base: kgs.length, counts, medianKg: median(kgs) };
    }),
    crops: (() => {
        const tally = {};
        parsedYield.forEach(p => Object.keys(p.crops).forEach(c => { tally[c] = (tally[c] || 0) + 1; }));
        return tally;
    })(),
    cashCrops: Object.fromEntries(['tea', 'sugarcane'].map(crop => {
        const kgs = parsedYield.map(p => p.crops[crop]).filter(Boolean);
        return [crop, { households: kgs.length, medianKg: median(kgs) }];
    })),
    unnamedCashCrop: parsedYield.filter(p => p.crops['cash crop (not named)']).length,
    milkHouseholds: parsedYield.filter(p => p.milkLitres > 0).length,
    noFoodCrop: parsedYield.filter(p => p.status === 'converted' && !foodKg(p)).length,
    notReadable: parsedYield.filter(p => p.status !== 'converted').length,
    assumed: parsedYield.filter(p => p.assumptions.length).length,
};

/* ── Distance to market ────────────────────────────────────────── */
const MARKET_BANDS = ['Less than 1 km', '1–3 km', '3–5 km', 'More than 5 km'];
const marketBand = (km) => (km < 1 ? 0 : km <= 3 ? 1 : km <= 5 ? 2 : 3);
const market = {
    bands: MARKET_BANDS,
    groups: forEachGroup(s => {
        const kms = s.map(r => parsedDistance[indexOf.get(r)].km).filter(km => km != null);
        const counts = [0, 0, 0, 0];
        kms.forEach(km => counts[marketBand(km)]++);
        return { base: kms.length, counts, medianKm: median(kms) };
    }),
    notReadable: parsedDistance.filter(d => d.status !== 'converted').length,
};

/* ── Vulnerability ─────────────────────────────────────────────── */
const vulnerabilityGroups = multiSelect(C.vulnerability, {
    'The Elderly': 'Elderly people',
    'Widows/Widowers': 'Widows and widowers',
    'Casual & Migrant Workers': 'Casual and migrant workers',
    'Adolescent Girls and Young Women': 'Adolescent girls and young women',
    'Child Headed Households': 'Child-headed households',
    'Single Mothers': 'Single mothers',
    'Persons LWD': 'Persons living with disability',
    'Orphaned & Vulnerable Children (OVCs)': 'Orphans and vulnerable children',
    'Persons Living with HIV': 'People living with HIV',
});

// What people wrote under "Others", grouped into a few themes
const OTHER_THEMES = [
    ['Small-scale farmers', /small ?(scale|holder)|young farmer/],
    ['Youth and the unemployed', /youth|unemploy|graduate|young (mother|unemployed)/],
    ['Poor households', /poor|poverty/],
    ['Fishing communities', /fish/],
    ['Not vulnerable / none', /^(none|no|non|na to any|not vulnerable|no vulnerability|none of the above|she does not fit.*)\.?$/],
];
const otherCol = C.vulnerability + 12; // "1 (i). If others, please specify."
const vulnerabilityOther = OTHER_THEMES.map(([label, re]) => ({
    label,
    count: rows.filter(r => re.test(cell(r, otherCol).toLowerCase())).length,
})).filter(t => t.count > 0);

const consulted = forEachGroup(s => Object.fromEntries(['Yes', 'Partially', 'No'].map(a => [a, count(s, r => cell(r, C.consulted) === a)])));

// Voices: chosen to cover water, food, youth jobs and disability, across counties
const QUOTE_ROWS = [397, 451, 404, 103, 167];
const AGE_WORD = { adults: 'Adult', elderly: 'Elderly', youth: 'Young' };
const quotes = QUOTE_ROWS.map(i => ({
    text: cell(rows[i], C.vulnerabilityHow).replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1'),
    who: `${AGE_WORD[cell(rows[i], C.age).toLowerCase()]} ${cell(rows[i], C.gender) === 'Female' ? 'woman' : 'man'}, ${cell(rows[i], C.county)}`,
}));

/* ── Barriers ──────────────────────────────────────────────────── */
const participationBarriers = multiSelect(C.barriers, {
    'Lack of information': 'Lack of information',
    'Financial limitations': 'Lack of money',
    'Lack of leadership opportunities': 'No leadership opportunities',
    'Cultural barriers': 'Cultural barriers',
    'Others': 'Other',
});
const fundingBarriers = multiSelect(C.funding, {
    'Lack of awareness about funding opportunities': 'Not knowing funding exists',
    'Inability to meet funding requirements': "Can't meet funding requirements",
    'Bureaucracy': 'Bureaucracy',
    'Limited technical capacity to develop proposals': "Can't write proposals",
    'Others': 'Other',
});
const fundingOtherCol = C.funding + 6; // "3 (i). If others, please specify."
const corruptionMentions = rows.filter(r => /corrupt|mismanage|nepotism/i.test(cell(r, fundingOtherCol))).length;

/* ── Write ─────────────────────────────────────────────────────── */
const output = {
    meta: {
        title: 'LAMA household survey — Kisumu, Vihiga and Nandi counties, Kenya',
        respondents: rows.length,
        source: 'Summarised from LAMA DATA_05.10.2026.xlsx by scripts/kenya-survey/aggregate-kenya.js — counts only, no personal data',
        units: { bagKg: BAG_KG, smallMeasureKg: SMALL_KG },
    },
    groupings: Object.fromEntries(Object.entries(GROUPINGS).map(([k, g]) => [k, {
        label: g.label,
        groups: g.groups.map(x => ({ ...x, n: SUBSETS[x.key].length })),
    }])),
    landOwnership, landSize, landSizeBands: Object.values(LAND_BANDS), farming,
    prioritySectors, climateImpacts, climateInfoAccess, infoFrequency,
    harvest, market,
    vulnerability: { groups: vulnerabilityGroups, other: vulnerabilityOther, consulted, quotes },
    barriers: { participation: participationBarriers, funding: fundingBarriers, corruptionMentions },
};
fs.writeFileSync(OUT_JSON, `${JSON.stringify(output, null, 2)}\n`);

const csvCell = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const reviewHeader = ['row', 'county', 'yield_answer', 'yield_status', 'food_kg', 'food_bags', 'crops_kg', 'milk_litres', 'not_measured', 'yield_notes', 'distance_answer', 'distance_km', 'distance_notes'];
const reviewRows = rows.map((r, i) => {
    const y = parsedYield[i];
    const d = parsedDistance[i];
    const food = foodKg(y);
    return [
        i + 2, cell(r, C.county), y.original, y.status, food || '', food ? Math.round((food / BAG_KG) * 10) / 10 : '',
        Object.entries(y.crops).map(([c, kg]) => `${c}: ${Math.round(kg)}`).join('; '),
        y.milkLitres || '', y.notMeasured.join('; '), y.assumptions.join('; '),
        d.original, d.km ?? '', d.how ?? d.status,
    ].map(csvCell).join(',');
});
fs.writeFileSync(OUT_REVIEW, `﻿${[reviewHeader.join(','), ...reviewRows].join('\n')}\n`);

console.log(`Wrote ${path.relative(ROOT, OUT_JSON)} and ${path.relative(ROOT, OUT_REVIEW)}`);
console.log(`Harvest: ${harvest.groups.overall.base} households with a food-crop amount, median ${harvest.groups.overall.medianKg} kg; ${harvest.notReadable} not readable`);
console.log(`Market: ${market.groups.overall.base} households, median ${market.groups.overall.medianKm} km; ${market.notReadable} not readable`);
