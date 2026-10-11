// Turns the free-text "Annual_ yield" and "Market_distance" answers into numbers.
// Every assumption is recorded so each conversion can be reviewed by a person.

const BAG_KG = 90;   // a bag or sack of produce, unless the answer gives another size
const SMALL_KG = 2;  // a koro / gorogoro / tin

// Crops grown mainly to eat: these make up the household "food harvest"
const FOOD_CROPS = ['maize', 'beans', 'sorghum', 'millet', 'groundnuts', 'cassava', 'sweet potatoes', 'arrowroots', 'soya', 'unnamed crop'];
const CASH_CROPS = ['tea', 'sugarcane', 'coffee'];

const CROPS = [
    ['maize', /maiz/], ['beans', /bean/], ['sorghum', /sorgh/], ['millet', /mill?et/],
    ['groundnuts', /ground ?nut/], ['cassava', /cassav/], ['sweet potatoes', /potato/], ['soya', /soya/],
    ['tea', /\btea\b/], ['sugarcane', /sugar ?cane|\bcane\b/], ['coffee', /coffee/],
    ['arrowroots', /arrow ?root/], ['vegetables', /kale|sukum|tomato|onion|vege/], ['bananas', /banana/], ['fish', /fish/], ['fodder', /nap+ier|nepier/],
];

// Answers too irregular for the general rules, converted by hand
const OVERRIDES = {
    'Tea - 1 basket is 8 kg ... Approximately 50 baskets in a year .': { crops: { tea: 400 }, note: '50 baskets × 8 kg' },
    '1300 bags in Kgs': { crops: { 'unnamed crop': 1300 }, note: 'read as 1,300 kg' },
    '3600 bags Kg': { crops: { 'unnamed crop': 3600 }, note: 'read as 3,600 kg' },
    '6000 bags of tea leaves': { crops: { tea: 6000 }, note: 'read as 6,000 kg of tea' },
    'About 1 and half sack of 40kg sack and 2 litres per Day': { crops: { 'unnamed crop': 60 }, milk: 730, note: '1.5 × 40 kg sacks; 2 litres a day' },
    'Season 1 -3 bags and season 2 atleast 2bags': { crops: { 'unnamed crop': 450 }, note: '3 + 2 bags over two seasons' },
    '90kkg bag of maize per season': { crops: { maize: 90 }, note: 'one 90 kg bag' },
    'Less than 1 bag': { crops: { 'unnamed crop': 45 }, note: '"less than a bag" read as half a bag' },
    'Less than a bag - 25 tins': { crops: { 'unnamed crop': 50 }, note: '25 tins × 2 kg' },
    '50 kg of maize/less than 1 bag': { crops: { maize: 50 }, note: '50 kg' },
    '400kg per month': { crops: { 'cash crop (not named)': 4800 }, note: 'monthly harvest of 400 kg, typical of tea' },
    '3 sucks of Maize 270kg': { crops: { maize: 270 }, note: '3 sacks = 270 kg, stated twice' },
    '2 bags of maize, (50kg bags)': { crops: { maize: 100 }, note: '2 × 50 kg bags' },
    '1 bag a whole sack of maize ,20 tins of beans': { crops: { maize: 90, beans: 40 }, note: '1 bag maize; 20 tins beans' },
    '200Kg bags per 90 KG only when there is sufficient rainfall and less when there is insufficient or unbearable raining': { unclear: true },
    '50_90': { unclear: true },
};

const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const NUM = String.raw`(\d+(?:\.\d+)?(?:\s*(?:-|–|to)\s*\d+(?:\.\d+)?)?|\d+\/\d+)`;

// "1-2" → 1.5, "1/4" → 0.25, "3" → 3
function toNumber(s) {
    s = s.replace(/,/g, '').trim();
    const range = s.split(/\s*(?:-|–|to)\s*/);
    if (range.length === 2 && range.every(v => v !== '' && !Number.isNaN(Number(v)))) return (Number(range[0]) + Number(range[1])) / 2;
    if (/^\d+\/\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); return a / b; }
    return Number(s);
}

// Normalise spellings so one set of patterns covers them
function tidy(text) {
    return text.toLowerCase()
        .replace(/(\d)(?:â½|½)/g, '$1.5').replace(/â½|½/g, '0.5').replace(/(\d)\s*,\s*(\d{3})(?!\d)/g, '$1$2')
        .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/g, w => WORDS[w])
        .replace(/(\d+(?:\.\d+)?)\s+and\s+(?:a\s+)?half/g, (_, n) => String(Number(n) + 0.5))
        .replace(/\bhalf\s+(?:a\s+)?/g, '0.5 ').replace(/\ba\s+quarter\s+(?:of\s+)?(?:a\s+)?/g, '0.25 ')
        .replace(/\bkilos?\b|\bkgs\b|\bkkg\b/g, 'kg')
        .replace(/\btonn?n?es?\b|\btones?\b|\btons?\b/g, 'tonne')
        .replace(/\bsucks?\b/g, 'sack')
        .replace(/\bliters?\b|\blitres?\b/g, 'litre');
}

// Split an answer into one piece per crop: commas, "and", or a new number after a word
function split(text) {
    const KEEP = new Set(['of', 'per', 'about', 'approximately', 'almost', 'is', 'at', 'in', 'than', 'around', 'between', 'each', 'gives', 'season']);
    const marked = text.replace(/([a-z)])\s+(?=\d)/g, (m, ch, offset, str) => {
        const prev = str.slice(0, offset + 1).split(/\s+/).pop();
        return KEEP.has(prev) ? m : `${ch} | `;
    });
    return marked.split(/\||,|;|\band\b|&|\bthen\b|\bplus\b/).map(p => p.trim()).filter(Boolean);
}

function readPiece(p) {
    const crop = (CROPS.find(([, re]) => re.test(p)) || [null])[0];
    const rate = /per day|daily|a day/.test(p) ? 365 : /per month|monthly/.test(p) ? 12 : 1;
    const size = p.match(/(\d+)\s*kg\s*(?:bags?|sacks?)|(?:bags?|sacks?)\s*(?:of|per)\s*(\d+)\s*kg|\(\s*(\d+)\s*kg/);
    const bagKg = size ? Number(size[1] || size[2] || size[3]) : BAG_KG;
    let m;
    if ((m = p.match(new RegExp(NUM + String.raw`\s*(?:litre|l\b)`))) || (m = p.match(new RegExp(NUM + String.raw`\s*kg\s*of\s*milk`)))) {
        return { crop: 'milk', litres: toNumber(m[1]) * rate };
    }
    if ((m = p.match(new RegExp(NUM + String.raw`\s*tonne`)))) return { crop, kg: toNumber(m[1]) * 1000 * rate, tonnes: true };
    if ((m = p.match(new RegExp(NUM + String.raw`\s*(?:\(\s*\d+\s*kg\s*\))?\s*(?:woven\s*)?(?:bags?|sacks?)`)))) return { crop, kg: toNumber(m[1]) * bagKg * rate };
    if ((m = p.match(/\ba\s+(?:whole\s+)?(?:bag|sack)/))) return { crop, kg: bagKg };
    if ((m = p.match(new RegExp(NUM + String.raw`\s*(?:koro\s*koros?|korokoros?|korokos?|koros?|gorogoros?|gororos?|tins?)`)))) return { crop, kg: toNumber(m[1]) * SMALL_KG * rate };
    if ((m = p.match(new RegExp(NUM + String.raw`\s*kg`)))) return { crop, kg: toNumber(m[1]) * rate };
    if ((m = p.match(new RegExp(NUM + String.raw`\s*(?:crates?|bunch(?:es)?|stalks?|basins?|baskets?|birds?|cups?)`)))) return { crop, other: m[0] };
    if ((m = p.match(new RegExp('^(?:about |approximately |around )?' + NUM + '$')))) return { crop, bare: toNumber(m[1]) };
    // "2.5 beans", "2 of sorghum": an amount and a crop but no unit
    if (crop && (m = p.match(new RegExp('^' + NUM + String.raw`\s+(?:of\s+)?[a-z]`)))) return { crop, bare: toNumber(m[1]) };
    return crop ? { crop, cropOnly: true } : null;
}

/** Annual yield → kg per crop, litres of milk, and the assumptions made. */
function parseYield(raw) {
    const original = String(raw).replace(/\s+/g, ' ').trim();
    const result = { original, crops: {}, milkLitres: 0, assumptions: [], notMeasured: [] };
    if (!original || /^(nil|none)$/i.test(original)) return { ...result, status: 'blank' };

    const override = OVERRIDES[original];
    if (override?.unclear) return { ...result, status: 'unclear' };
    if (override) {
        return { ...result, status: 'converted', crops: { ...override.crops }, milkLitres: override.milk || 0, assumptions: [`converted by hand: ${override.note}`] };
    }

    let lastCrop = null;
    let pendingCrop = null;
    let found = false;
    for (const piece of split(tidy(original))) {
        const r = readPiece(piece);
        if (!r) continue;
        if (r.cropOnly) { pendingCrop = r.crop; continue; }
        found = true;
        if (r.crop === 'milk') { result.milkLitres += r.litres; continue; }
        if (r.other) { result.notMeasured.push(r.other); continue; }
        // Food crops are counted in bags or kg; tonnes with no crop named are tea or sugarcane
        const crop = r.crop || pendingCrop || (r.tonnes ? 'cash crop (not named)' : lastCrop) || 'unnamed crop';
        pendingCrop = null;
        let kg = r.kg;
        if (r.bare != null) {
            // No unit: small numbers are bags (the most common answer), large numbers kg
            if (r.bare <= 100) { kg = r.bare * BAG_KG; result.assumptions.push(`"${piece}" has no unit, read as bags`); }
            else { kg = r.bare; result.assumptions.push(`"${piece}" has no unit, read as kg`); }
        }
        result.crops[crop] = (result.crops[crop] || 0) + kg;
        if (CASH_CROPS.includes(crop) || FOOD_CROPS.includes(crop)) lastCrop = crop;
    }
    if (!found) return { ...result, status: 'unclear' };
    if (/per (?:acre|ha|hector)|in my [\d.]+ ?ha|per [\d.]+ ?ha/i.test(original)) result.assumptions.push('quoted for an area of land; used as the household total');

    // Large amounts with no crop named are tea or sugarcane, not food crops
    const unnamed = result.crops['unnamed crop'];
    if (unnamed && unnamed >= 5000) {
        delete result.crops['unnamed crop'];
        result.crops['cash crop (not named)'] = unnamed;
        result.assumptions.push('large amount with no crop named, treated as a cash crop (tea or sugarcane)');
    }
    return { ...result, status: 'converted' };
}

/** Food harvest in kg: grains, pulses and root crops only. */
function foodKg(parsed) {
    return FOOD_CROPS.reduce((sum, crop) => sum + (parsed.crops[crop] || 0), 0);
}

/** Market distance → km, with how it was read. */
function parseDistance(raw) {
    const original = String(raw).replace(/\s+/g, ' ').trim();
    if (!original) return { original, status: 'blank' };
    const t = original.toLowerCase()
        .replace(/1â½|1½/g, '1.5').replace(/^i km/, '1 km').replace(/^3 8km/, '3.8km').replace(/(\d),\s*(?=k)/, '$1 ');
    if (/less than|below/.test(t)) return { original, status: 'converted', km: 0.5, how: '"less than 1 km" read as 0.5 km' };

    const matches = [...t.matchAll(/(\d+(?:\.\d+)?(?:\s*(?:-|–|to)\s*\d+(?:\.\d+)?)?)\s*(k\.?\s?m\.?|kms?|kn\b|kilomet\w*|metres?|meters?|m\b)?/g)];
    if (!matches.length) return { original, status: 'unclear' };
    const readings = matches.map(([, n, unit = '']) => {
        const v = toNumber(n);
        if (/^k/.test(unit)) return { km: v, how: 'km' };
        if (/^m/.test(unit)) return { km: v / 1000, how: 'metres converted to km' };
        return v > 50 ? { km: v / 1000, how: 'no unit; large number read as metres' } : { km: v, how: 'no unit; read as km' };
    });
    // When two markets are named, keep the nearest
    const nearest = readings.sort((a, b) => a.km - b.km)[0];
    const how = readings.length > 1 ? `${nearest.how}; nearest of ${readings.length} markets` : nearest.how;
    return { original, status: 'converted', km: Math.round(nearest.km * 100) / 100, how };
}

module.exports = { parseYield, parseDistance, foodKg, BAG_KG, SMALL_KG, FOOD_CROPS, CASH_CROPS };
