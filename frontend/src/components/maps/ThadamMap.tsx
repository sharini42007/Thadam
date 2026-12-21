import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type {
  GlacialLake,
  Glacier,
  InfrastructureItem,
  RouteOption,
  Settlement,
} from '@/types';
import { riskHexColor } from '@/lib/utils';

export interface MapLayerVisibility {
  glaciers?: boolean;
  lakes?: boolean;
  drainage?: boolean;
  settlements?: boolean;
  infrastructure?: boolean;
  riskZones?: boolean;
  terrainTiles?: boolean;
}

interface ThadamMapProps {
  glaciers?: Glacier[];
  lakes?: GlacialLake[];
  settlements?: Settlement[];
  infrastructure?: InfrastructureItem[];
  routes?: RouteOption[];
  selectedRouteId?: string;
  layers?: MapLayerVisibility;
  heightClass?: string;
  onSelectLake?: (lake: GlacialLake) => void;
  onSelectGlacier?: (glacier: Glacier) => void;
  onSelectSettlement?: (settlement: Settlement) => void;
}

export const ThadamMap: React.FC<ThadamMapProps> = ({
  glaciers = [],
  lakes = [],
  settlements = [],
  infrastructure = [],
  routes = [],
  selectedRouteId,
  layers = {
    glaciers: true,
    lakes: true,
    drainage: true,
    settlements: true,
    infrastructure: true,
    riskZones: true,
    terrainTiles: false,
  },
  heightClass = 'h-[440px]',
  onSelectLake,
  onSelectGlacier,
  onSelectSettlement,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const overlayRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [29.8, 82.5],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
    });
    const baseTiles = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, USGS, NOAA, OpenStreetMap contributors',
        maxZoom: 18,
      }
    ).addTo(map);
    tileRef.current = baseTiles;
    overlayRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  // Switch between dark OSM and OpenTopoMap terrain tiles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    const url = layers.terrainTiles
      ? 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
    const attribution = layers.terrainTiles
      ? 'Map data: &copy; OpenStreetMap, SRTM | Style: &copy; OpenTopoMap'
      : 'Tiles &copy; Esri &mdash; Source: Esri, USGS, NOAA, OpenStreetMap contributors';
    tileRef.current = L.tileLayer(url, { attribution, maxZoom: 17 }).addTo(map);
  }, [layers.terrainTiles]);

  // Draw overlays
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayRef.current;
    if (!map || !group) return;
    group.clearLayers();

    const boundsPoints: [number, number][] = [];

    if (layers.glaciers) {
      glaciers.forEach((g) => {
        boundsPoints.push([g.latitude, g.longitude]);
        const poly = L.geoJSON(g.boundary as GeoJSON.GeoJsonObject, {
          style: {
            color: '#67E8F9',
            weight: 2,
            fillColor: '#67E8F9',
            fillOpacity: 0.22,
          },
        }).addTo(group);
        poly.bindPopup(
          `<div style="min-width:190px">
            <div style="font-size:11px;color:#67E8F9;font-weight:700">${g.code} • Glacier (Demo)</div>
            <div style="font-size:14px;font-weight:700;margin:2px 0">${g.name}</div>
            <div style="font-size:12px;color:#cbd5e1">${g.region} • ${g.basin}</div>
            <div style="font-size:12px;margin-top:6px">Area: <b>${g.area_km2} km²</b> • Retreat: <b>${g.retreat_rate_m_yr} m/yr</b></div>
            <div style="font-size:11px;color:#94a3b8;margin-top:4px">Elev: ${g.elevation_m.toLocaleString()} m • ${g.status}</div>
          </div>`
        );
        if (onSelectGlacier) poly.on('click', () => onSelectGlacier(g));

        L.circleMarker([g.latitude, g.longitude], {
          radius: 5,
          color: '#67E8F9',
          fillColor: '#F8FAFC',
          fillOpacity: 0.9,
          weight: 2,
        }).addTo(group);
      });
    }

    if (layers.drainage) {
      lakes.forEach((l) => {
        L.geoJSON(l.drainage as GeoJSON.GeoJsonObject, {
          style: {
            color: '#38BDF8',
            weight: 2.5,
            dashArray: '6, 6',
            opacity: 0.85,
          },
        })
          .bindPopup(`<b>Drainage Flow (Demo)</b><br/>Downstream corridor from ${l.name}`)
          .addTo(group);
      });
    }

    if (layers.lakes) {
      lakes.forEach((l) => {
        boundsPoints.push([l.latitude, l.longitude]);
        const color = riskHexColor(l.risk_category);
        if (layers.riskZones) {
          L.circle([l.latitude, l.longitude], {
            radius: l.risk_category === 'Very High' ? 7500 : l.risk_category === 'High' ? 5500 : 3800,
            color,
            weight: 1,
            fillColor: color,
            fillOpacity: 0.14,
          }).addTo(group);
        }
        const poly = L.geoJSON(l.polygon as GeoJSON.GeoJsonObject, {
          style: {
            color,
            weight: 2.2,
            fillColor: '#38BDF8',
            fillOpacity: 0.45,
          },
        }).addTo(group);
        poly.bindPopup(
          `<div style="min-width:210px">
            <div style="font-size:11px;color:${color};font-weight:700">${l.risk_category.toUpperCase()} RISK (DEMO)</div>
            <div style="font-size:14px;font-weight:700;margin:2px 0">${l.name}</div>
            <div style="font-size:12px;color:#cbd5e1">${l.region} • ${l.lake_type}</div>
            <div style="font-size:12px;margin-top:6px">Area: <b>${l.area_ha} ha</b> (+${l.area_change_pct_5yr}% / 5yr)</div>
            <div style="font-size:12px">Prototype Score: <b>${l.risk_score}/100</b></div>
            <div style="font-size:11px;color:#94a3b8;margin-top:4px">Est. Volume: ${l.estimated_volume_mcm} MCM • Freeboard: ${l.dam_freeboard_m} m</div>
          </div>`
        );
        if (onSelectLake) poly.on('click', () => onSelectLake(l));

        const dot = L.circleMarker([l.latitude, l.longitude], {
          radius: 7,
          color: '#F8FAFC',
          fillColor: color,
          fillOpacity: 0.95,
          weight: 2,
        }).addTo(group);
        if (onSelectLake) dot.on('click', () => onSelectLake(l));
      });
    }

    if (layers.settlements) {
      settlements.forEach((s) => {
        boundsPoints.push([s.latitude, s.longitude]);
        const col = riskHexColor(s.vulnerability_category);
        const marker = L.circleMarker([s.latitude, s.longitude], {
          radius: 6.5,
          color: col,
          fillColor: '#0B2438',
          fillOpacity: 0.95,
          weight: 2.5,
        }).addTo(group);
        marker.bindPopup(
          `<div style="min-width:195px">
            <div style="font-size:11px;color:${col};font-weight:700">Settlement • ${s.vulnerability_category}</div>
            <div style="font-size:14px;font-weight:700;margin:2px 0">${s.name}</div>
            <div style="font-size:12px">Population (demo): <b>${s.population.toLocaleString()}</b></div>
            <div style="font-size:12px">Est. Arrival: <b>~${s.estimated_flood_arrival_min} min</b></div>
            <div style="font-size:11px;color:#94a3b8;margin-top:4px">Nearest shelter: ${s.nearest_shelter}</div>
          </div>`
        );
        if (onSelectSettlement) marker.on('click', () => onSelectSettlement(s));
      });
    }

    if (layers.infrastructure) {
      infrastructure.forEach((inf) => {
        boundsPoints.push([inf.latitude, inf.longitude]);
        const color =
          inf.infra_type === 'shelter'
            ? '#34D399'
            : inf.infra_type === 'hospital'
            ? '#67E8F9'
            : inf.infra_type === 'bridge'
            ? '#F59E0B'
            : '#A7B8C8';
        L.circleMarker([inf.latitude, inf.longitude], {
          radius: 5,
          color: '#F8FAFC',
          fillColor: color,
          fillOpacity: 0.95,
          weight: 1.5,
        })
          .bindPopup(
            `<div style="min-width:170px">
              <div style="font-size:11px;color:${color};font-weight:700;text-transform:uppercase">${inf.infra_type}</div>
              <div style="font-size:13px;font-weight:700;margin:2px 0">${inf.name}</div>
              <div style="font-size:11px;color:#cbd5e1">Exposure: ${inf.exposure_level}</div>
              ${inf.capacity > 0 ? `<div style="font-size:11px">Capacity: ${inf.capacity.toLocaleString()}</div>` : ''}
            </div>`
          )
          .addTo(group);
      });
    }

    if (routes.length > 0) {
      routes.forEach((r) => {
        const isPrimary = r.id === selectedRouteId || (!selectedRouteId && r.recommended);
        const latlngs = r.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]);
        latlngs.forEach((pt) => boundsPoints.push(pt));
        L.polyline(latlngs, {
          color: isPrimary ? '#34D399' : '#38BDF8',
          weight: isPrimary ? 5 : 3,
          opacity: isPrimary ? 0.95 : 0.72,
          dashArray: isPrimary ? undefined : '8, 7',
        })
          .bindPopup(
            `<b>${r.label}</b><br/>Distance: ${r.distance_km} km<br/>Walk: ~${r.est_walk_min} min | Drive: ~${r.est_vehicle_min} min<br/><i>Simulated demo route</i>`
          )
          .addTo(group);
      });
    }

    if (boundsPoints.length > 0) {
      const bounds = L.latLngBounds(boundsPoints);
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: routes.length > 0 ? 12 : 9 });
    }
  }, [glaciers, lakes, settlements, infrastructure, routes, selectedRouteId, layers, onSelectLake, onSelectGlacier, onSelectSettlement]);

  return (
    <div className={`relative isolate z-0 w-full overflow-hidden rounded-2xl border border-sky-300/20 ${heightClass}`}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 left-2 z-[400] flex flex-wrap items-center gap-2 rounded-lg border border-sky-300/20 bg-[#071B2C]/85 px-2.5 py-1 text-[10px] text-[#A7B8C8] backdrop-blur">
        <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#67E8F9]" /> Glacier</span>
        <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#38BDF8]" /> Lake</span>
        <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#EF4444]" /> Very High</span>
        <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#F59E0B]" /> High</span>
        <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-[#34D399]" /> Shelter/Route</span>
      </div>
    </div>
  );
};
