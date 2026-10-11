// African countries, their regions and the names used by the world-atlas map shapes.
// Shared by the interventions database map and filters so colours, filters and counts agree.

// Soft fill for land, deeper tone for hover, and a solid dot for legends
export const REGIONS = [
    { key: 'North Africa', fill: '#EADFC0', hover: '#DCC68C', dot: '#C4A44E', view: { coordinates: [10, 26], zoom: 1.9 } },
    { key: 'West Africa', fill: '#F6D2B8', hover: '#EDB48C', dot: '#DE8A55', view: { coordinates: [-2, 12], zoom: 2.3 } },
    { key: 'Central Africa', fill: '#DCD3F0', hover: '#C2B4E6', dot: '#8F7BD0', view: { coordinates: [19, -1], zoom: 2.3 } },
    { key: 'East Africa', fill: '#BFE4DC', hover: '#94D2C5', dot: '#3E9F8C', view: { coordinates: [43, -3], zoom: 1.75 } },
    { key: 'Southern Africa', fill: '#C9DCF2', hover: '#A3C3E9', dot: '#5486C9', view: { coordinates: [28, -20], zoom: 2.1 } },
];
export const REGION_BY_KEY = Object.fromEntries(REGIONS.map(r => [r.key, r]));

// Every African country (world-atlas names, plus small island states the atlas omits) → region
export const COUNTRY_REGION = {
    'Algeria': 'North Africa', 'Egypt': 'North Africa', 'Libya': 'North Africa', 'Morocco': 'North Africa',
    'Tunisia': 'North Africa', 'W. Sahara': 'North Africa', 'Sudan': 'North Africa', 'Chad': 'North Africa',
    'Benin': 'West Africa', 'Burkina Faso': 'West Africa', 'Cabo Verde': 'West Africa', "Côte d'Ivoire": 'West Africa',
    'Gambia': 'West Africa', 'Ghana': 'West Africa', 'Guinea': 'West Africa', 'Guinea-Bissau': 'West Africa',
    'Liberia': 'West Africa', 'Mali': 'West Africa', 'Mauritania': 'West Africa', 'Niger': 'West Africa',
    'Nigeria': 'West Africa', 'Senegal': 'West Africa', 'Sierra Leone': 'West Africa', 'Togo': 'West Africa',
    'Cameroon': 'Central Africa', 'Central African Rep.': 'Central Africa', 'Congo': 'Central Africa',
    'Dem. Rep. Congo': 'Central Africa', 'Eq. Guinea': 'Central Africa', 'Gabon': 'Central Africa',
    'São Tomé and Principe': 'Central Africa',
    'Burundi': 'East Africa', 'Comoros': 'East Africa', 'Djibouti': 'East Africa', 'Eritrea': 'East Africa',
    'Ethiopia': 'East Africa', 'Kenya': 'East Africa', 'Mauritius': 'East Africa', 'Rwanda': 'East Africa',
    'Seychelles': 'East Africa', 'Somalia': 'East Africa', 'Somaliland': 'East Africa', 'S. Sudan': 'East Africa',
    'Tanzania': 'East Africa', 'Uganda': 'East Africa',
    'Angola': 'Southern Africa', 'Botswana': 'Southern Africa', 'eSwatini': 'Southern Africa',
    'Lesotho': 'Southern Africa', 'Madagascar': 'Southern Africa', 'Malawi': 'Southern Africa',
    'Mozambique': 'Southern Africa', 'Namibia': 'Southern Africa', 'South Africa': 'Southern Africa',
    'Zambia': 'Southern Africa', 'Zimbabwe': 'Southern Africa',
};

// Project data country names → world-atlas names
const ATLAS_NAMES = {
    'Central African Republic': 'Central African Rep.',
    'Democratic Republic of the Congo': 'Dem. Rep. Congo',
    'Eswatini': 'eSwatini',
    'Swaziland': 'eSwatini',
    'South Sudan': 'S. Sudan',
    'United Republic of Tanzania': 'Tanzania',
    'Ivory Coast': "Côte d'Ivoire",
};

// World-atlas names → names shown to people
const DISPLAY_NAMES = {
    'Central African Rep.': 'Central African Republic',
    'Dem. Rep. Congo': 'DR Congo',
    'eSwatini': 'Eswatini',
    'S. Sudan': 'South Sudan',
    'Eq. Guinea': 'Equatorial Guinea',
};

export const toAtlasName = (country) => {
    const trimmed = (country || '').trim();
    return ATLAS_NAMES[trimmed] ?? trimmed;
};
export const displayName = (atlasName) => DISPLAY_NAMES[atlasName] ?? atlasName;
export const regionOf = (atlasName) => COUNTRY_REGION[atlasName] ?? 'Other';
