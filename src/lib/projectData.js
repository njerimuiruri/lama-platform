// Cleans up values in data/data/projects.json so filters, maps and lists agree.
// Country names and regions live in ./africaRegions.js.

export function cleanValue(value) {
    const v = (value || '').trim();
    return v && v.toLowerCase() !== 'none' ? v : null;
}

export const amountOf = (project) => parseFloat(project['Project Amount ($ Million)'] || 0) || 0;

// One funder entry can list several ("AfDB, Government, GCA"); tidy the common spellings
const FUNDER_LABELS = {
    'GCF': 'Green Climate Fund',
    'GEF Trust Fund': 'Global Environment Facility',
    'UNDP GEF': 'Global Environment Facility',
    'African Development Bank (AFDB)': 'African Development Bank',
    'African Development Bank (AfDB)': 'African Development Bank',
    'World Food Programme (WFP)': 'World Food Programme',
    'GCA': 'Global Center on Adaptation',
};
export function fundersOf(project) {
    const raw = cleanValue(project.Funders);
    if (!raw) return [];
    return [...new Set(raw.split(',').map(f => f.trim()).filter(Boolean).map(f => FUNDER_LABELS[f] ?? f))];
}

// First year of a period such as "2020-2026"
export const startYear = (project) => parseInt(String(project.Period || '').split('-')[0], 10) || 0;
