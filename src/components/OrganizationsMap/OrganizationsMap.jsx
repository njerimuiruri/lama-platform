"use client";
import { useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const BRAND = "#0d9c5a";
const BRAND_DARK = "#065f3a";
const RING = 0.045; // degrees between a county headquarters and the organizations around it

/**
 * Only the county of each organization is known, so its dot sits on a small ring around
 * the county headquarters. Positions come from the full list, so dots stay put when filtering.
 */
function placeOrganizations(organizations, counties) {
  const byCounty = {};
  organizations.forEach((o) => (byCounty[o.county] ??= []).push(o));

  const positions = {};
  counties.forEach((c) => {
    const group = byCounty[c.name] ?? [];
    // Always on the ring (never the centre) so the dot doesn't cover the county label
    group.forEach((o, i) => {
      const angle = (2 * Math.PI * i) / group.length - Math.PI / 2;
      positions[o.id] = [c.lat + RING * Math.sin(angle), c.lng + RING * Math.cos(angle)];
    });
  });
  return positions;
}

export default function OrganizationsMap({ organizations, visibleIds, counties, activeId, onSelect }) {
  const positions = useMemo(() => placeOrganizations(organizations, counties), [organizations, counties]);
  const visible = organizations.filter((o) => visibleIds.has(o.id) && positions[o.id]);
  // Frame every organization (not just the filtered ones) so the view stays steady
  const bounds = useMemo(() => Object.values(positions), [positions]);

  return (
    <div className="h-[320px] lg:h-[360px] w-full rounded-xl overflow-hidden border border-gray-100 relative z-0">
      <MapContainer bounds={bounds} boundsOptions={{ padding: [28, 28] }} zoomSnap={0.5} minZoom={7} maxZoom={13} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* County labels sit on the headquarters the dots circle around */}
        {counties.map((c) => (
          <CircleMarker key={c.key} center={[c.lat, c.lng]} radius={0} stroke={false}>
            <Tooltip permanent direction="center" className="org-county-label">{c.name}</Tooltip>
          </CircleMarker>
        ))}

        {visible.map((o) => {
          const active = o.id === activeId;
          return (
            <CircleMarker
              key={o.id}
              center={positions[o.id]}
              radius={active ? 11 : 8}
              pathOptions={{ color: "#ffffff", weight: 2, fillColor: active ? BRAND_DARK : BRAND, fillOpacity: 1 }}
              eventHandlers={{ click: () => onSelect?.(o.id) }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <span className="font-semibold">{o.name}</span>
                <span className="block text-gray-500">{o.county}{o.nature ? ` · ${o.nature}` : ""}</span>
              </Tooltip>
              <Popup>
                <div className="min-w-[200px] max-w-[260px]">
                  <p className="font-semibold text-gray-900 text-sm leading-snug">{o.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{o.county} County{o.nature ? ` · ${o.nature}` : ""}</p>
                  {o.activities.length > 0 ? (
                    <ul className="mt-2 space-y-0.5 text-xs text-gray-700 list-disc pl-4">
                      {o.activities.slice(0, 4).map((a) => <li key={a}>{a}</li>)}
                      {o.activities.length > 4 && <li className="list-none -ml-4 text-gray-400">+{o.activities.length - 4} more below</li>}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs text-gray-400">No activities recorded yet.</p>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      <style jsx global>{`
        .org-county-label {
          background: transparent;
          border: none;
          box-shadow: none;
          font-weight: 700;
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #374151;
          text-shadow: 0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff;
        }
        .org-county-label::before { display: none; }
      `}</style>
    </div>
  );
}
