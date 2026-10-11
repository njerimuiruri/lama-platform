"use client";
import React, { useEffect, useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from "react-simple-maps";
import { geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { COUNTRY_REGION, REGIONS, REGION_BY_KEY, displayName } from "@/lib/africaRegions";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const DEFAULT_VIEW = { coordinates: [19, 1.5], zoom: 1 };
const SITE_ZOOM = 3; // from this zoom level, individual project sites replace country bubbles
const BRAND = "#0d9c5a";

// Load the country shapes once per visit, however many times the map mounts
let shapesPromise;
const loadShapes = () => {
  shapesPromise ??= fetch(GEO_URL)
    .then((res) => res.json())
    .then((topology) => feature(topology, topology.objects.countries));
  return shapesPromise;
};

/**
 * Africa map in the style of the UNFCCC climate action map: countries shaded by region,
 * one numbered bubble per country, and individual project sites once zoomed in.
 * items: [{ country (atlas name), lat, lng }] — already filtered by the page.
 */
export default function InterventionsMap({
  items = [],
  regionCounts = {},
  selectedRegion = null,
  selectedCountry = null,
  highlightCountry = null,
  onSelectRegion,
  onCountryClick,
}) {
  const [shapes, setShapes] = useState(null);
  const [view, setView] = useState(DEFAULT_VIEW);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    let cancelled = false;
    loadShapes().then((s) => { if (!cancelled) setShapes(s); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // Centre of each African country, where its bubble sits
  const anchors = useMemo(() => {
    const result = {};
    shapes?.features.forEach((f) => {
      if (COUNTRY_REGION[f.properties.name]) result[f.properties.name] = geoCentroid(f);
    });
    return result;
  }, [shapes]);

  const countries = useMemo(() => {
    const grouped = {};
    items.forEach((p) => {
      if (!grouped[p.country]) grouped[p.country] = { count: 0, sites: [] };
      grouped[p.country].count++;
      if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) grouped[p.country].sites.push([p.lng, p.lat]);
    });
    return grouped;
  }, [items]);

  const sites = useMemo(() => {
    const grouped = {};
    items.forEach((p) => {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return;
      const key = `${p.lat.toFixed(3)},${p.lng.toFixed(3)}`;
      grouped[key] ??= { key, coordinates: [p.lng, p.lat], country: p.country, count: 0 };
      grouped[key].count++;
    });
    return Object.values(grouped);
  }, [items]);

  // Bubble position: the country's centre, or its projects' average for islands the atlas omits
  const bubbleAt = (country) => {
    if (anchors[country]) return anchors[country];
    const s = countries[country]?.sites ?? [];
    if (!s.length) return null;
    return [s.reduce((a, [x]) => a + x, 0) / s.length, s.reduce((a, [, y]) => a + y, 0) / s.length];
  };

  // Follow the page's filters: zoom to the chosen country or region
  useEffect(() => {
    if (selectedCountry) {
      const at = bubbleAt(selectedCountry);
      if (at) { setView({ coordinates: at, zoom: 4 }); return; }
    }
    setView(selectedRegion ? REGION_BY_KEY[selectedRegion].view : DEFAULT_VIEW);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry, selectedRegion, shapes]);

  const maxCount = Math.max(...Object.values(countries).map((c) => c.count), 1);
  const showSites = view.zoom >= SITE_ZOOM;
  const focus = hovered || highlightCountry;
  const zoomBy = (factor) => setView((v) => ({ ...v, zoom: Math.min(Math.max(v.zoom * factor, 1), 8) }));
  const resetView = () => setView(selectedRegion ? REGION_BY_KEY[selectedRegion].view : DEFAULT_VIEW);
  const pick = (country) => onCountryClick?.(country);

  const hoverData = hovered && countries[hovered];
  const hoverRegion = hovered && REGION_BY_KEY[COUNTRY_REGION[hovered]];

  return (
    <div className="relative h-[380px] sm:h-[480px] lg:h-[560px] rounded-xl overflow-hidden bg-[#f7fafc]">
      <ComposableMap projection="geoMercator" projectionConfig={{ rotate: [-20, 0, 0], scale: 400 }} style={{ width: "100%", height: "100%" }}>
        <ZoomableGroup
          center={view.coordinates}
          zoom={view.zoom}
          minZoom={1}
          maxZoom={8}
          onMoveEnd={({ coordinates, zoom }) => setView({ coordinates, zoom })}
          filterZoomEvent={(e) => e.type !== "wheel"}
        >
          {shapes && (
            <Geographies geography={shapes}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const name = geo.properties.name;
                  const region = REGION_BY_KEY[COUNTRY_REGION[name]];
                  const data = countries[name];
                  const inRegion = region && (!selectedRegion || selectedRegion === region.key);
                  const active = focus === name || selectedCountry === name;

                  let fill = "#eceff3"; // rest of the world
                  if (region) fill = inRegion ? (active ? region.hover : region.fill) : "#e4e7eb";

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={fill}
                      fillOpacity={region && inRegion && !data ? 0.5 : 1}
                      stroke="#fff"
                      strokeWidth={0.6 / view.zoom}
                      style={{
                        default: { outline: "none", transition: "fill 0.2s ease" },
                        hover: { outline: "none", fill: data ? region.hover : fill, cursor: data ? "pointer" : "default" },
                        pressed: { outline: "none" },
                      }}
                      onMouseEnter={() => { if (data) setHovered(name); }}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => { if (data) pick(name); }}
                    />
                  );
                })
              }
            </Geographies>
          )}

          {/* Zoomed out: one numbered bubble per country (largest first, so small ones sit on top) */}
          {!showSites && shapes && Object.entries(countries)
            .sort((a, b) => b[1].count - a[1].count)
            .map(([country, data]) => {
              const at = bubbleAt(country);
              if (!at) return null;
              const isActive = focus === country || selectedCountry === country;
              const r = (10 + 8 * Math.sqrt(data.count / maxCount)) / view.zoom;
              return (
                <Marker key={country} coordinates={at}>
                  <g
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => setHovered(country)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => pick(country)}
                    role="button"
                    aria-label={`${displayName(country)}: ${data.count} projects`}
                  >
                    <circle
                      r={r}
                      fill={isActive ? BRAND : "#fff"}
                      stroke={BRAND}
                      strokeWidth={2.5 / view.zoom}
                      style={{ transition: "fill 0.15s ease", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.15))" }}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={(data.count > 99 ? 10 : 12) / view.zoom}
                      fontWeight={700}
                      fill={isActive ? "#fff" : "#064e3b"}
                      style={{ pointerEvents: "none" }}
                    >
                      {data.count}
                    </text>
                  </g>
                </Marker>
              );
            })}

          {/* Zoomed in: each project site */}
          {showSites && sites.map((site) => {
            const isActive = focus === site.country || selectedCountry === site.country;
            return (
              <Marker key={site.key} coordinates={site.coordinates}>
                <g
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHovered(site.country)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => pick(site.country)}
                >
                  <circle r={(site.count > 1 ? 8 : 5) / view.zoom} fill={isActive ? "#065f46" : BRAND} stroke="#fff" strokeWidth={1.5 / view.zoom} />
                  {site.count > 1 && (
                    <text textAnchor="middle" dominantBaseline="central" fontSize={9 / view.zoom} fontWeight={700} fill="#fff" style={{ pointerEvents: "none" }}>
                      {site.count}
                    </text>
                  )}
                </g>
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>

      {/* Zoom controls */}
      <div className="absolute top-3 left-3 flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
        <button onClick={() => zoomBy(1.5)} className="p-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900" aria-label="Zoom in">
          <Plus className="w-4 h-4" />
        </button>
        <button onClick={() => zoomBy(1 / 1.5)} className="p-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-t border-gray-100" aria-label="Zoom out">
          <Minus className="w-4 h-4" />
        </button>
        <button onClick={resetView} className="p-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-t border-gray-100" aria-label="Reset map view">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Hover card */}
      {hoverData && (
        <div className="hidden sm:block absolute top-3 right-3 w-56 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 p-4 pointer-events-none">
          {hoverRegion && (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: hoverRegion.dot }} />
              {hoverRegion.key}
            </p>
          )}
          <p className="text-base font-bold text-gray-900 mt-0.5">{displayName(hovered)}</p>
          <p className="text-sm text-gray-600 mt-0.5">
            <strong className="text-[#0d9c5a]">{hoverData.count}</strong> {hoverData.count === 1 ? "project" : "projects"}
          </p>
          <p className="text-xs text-gray-400 mt-2">Click to see its projects</p>
        </div>
      )}

      {/* Region legend — doubles as a quick region filter */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto flex flex-wrap gap-1 rounded-xl bg-white/90 backdrop-blur-sm border border-gray-100 shadow-sm p-1.5">
        {REGIONS.map((region) => {
          const isActive = selectedRegion === region.key;
          const isDimmed = selectedRegion && !isActive;
          return (
            <button
              key={region.key}
              onClick={() => onSelectRegion?.(isActive ? null : region.key)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors ${isActive ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"} ${isDimmed ? "opacity-50" : ""}`}
            >
              <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: region.fill, boxShadow: `inset 0 0 0 1px ${region.dot}` }} />
              {region.key.replace(" Africa", "")}
              <span className={`tabular-nums ${isActive ? "text-white/60" : "text-gray-400"}`}>{regionCounts[region.key] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <p className="hidden md:block absolute bottom-4 right-4 text-[11px] text-gray-400">
        {showSites ? "Showing individual project sites" : "Zoom in to see project sites"}
      </p>

      {items.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="rounded-xl bg-white shadow border border-gray-100 px-4 py-3 text-sm font-medium text-gray-700">No projects match these filters</p>
        </div>
      )}
    </div>
  );
}
