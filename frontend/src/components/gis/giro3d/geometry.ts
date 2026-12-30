import type { Geometry } from 'ol/geom.js';
import type MultiPolygon from 'ol/geom/MultiPolygon.js';
import type Polygon from 'ol/geom/Polygon.js';
import type { Object3D } from 'three';
import type {
  BarangayGISData,
  DiseaseSubMode,
  MapLayer,
  MovementRecord,
  SimulationColorMode,
  SimulatedBarangayState,
} from '../types';

// Convert latitude/longitude (EPSG:4326) into Web Mercator meters (EPSG:3857).
export function latLngToWebMercator(lat: number, lng: number): [number, number] {
  const x = (lng * 20037508.34) / 180;
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const y =
    ((Math.log(Math.tan(((90 + clampedLat) * Math.PI) / 360)) / (Math.PI / 180)) *
      20037508.34) /
    180;
  return [x, y];
}

// One shared metric lookup keeps each barangay's extrusion height tied to the active GIS layer.
export function getMetricValue(
  data: BarangayGISData | undefined,
  layer: MapLayer,
  diseaseSubMode: DiseaseSubMode,
  simulation: SimulatedBarangayState | undefined,
  livestockType: string,
  simulationColorMode: SimulationColorMode,
): number {
  if (!data) return 0;

  switch (layer) {
    case 'cattle': {
      if (!livestockType || livestockType.toLowerCase() === 'cattle') return data.cattle;
      if (livestockType.toUpperCase() === 'ALL') return data.total_livestock;
      return (
        data.species_breakdown.find(
          (item) => item.species.toLowerCase() === livestockType.toLowerCase(),
        )?.heads ?? 0
      );
    }
    case 'disease':
      if (diseaseSubMode === 'simulation' && simulation) {
        return simulationColorMode === 'pressure'
          ? simulation.transmissionPressure
          : simulation.cases;
      }
      if (diseaseSubMode === 'reported') return data.disease_cases ?? 0;
      if ((data.active_cases ?? 0) > 0 || (data.fmd_active_cases ?? 0) > 0) {
        return Math.max(data.active_cases, data.fmd_active_cases ?? 0);
      }
      // Haversine buffer zone elevated warning tier in 3D
      if (
        Boolean(data.is_in_monitoring_radius) ||
        data.disease_risk === 'medium' ||
        data.disease_zone === 'monitoring_radius'
      ) {
        return 0;
      }
      return 0;
    case 'milk':
      return data.milk;
    case 'farmer_meat':
      return data.farmer_meat ?? 0;
    case 'slaughter_yield':
    case 'meat':
      return data.slaughter_yield ?? data.meat ?? 0;
    case 'mortality':
      if (livestockType.toUpperCase() === 'ALL') return data.mortality;
      return (
        data.mortality_by_species?.find(
          (item) => item.species.toLowerCase() === livestockType.toLowerCase(),
        )?.heads ?? (livestockType.toLowerCase() === 'cattle' ? data.mortality : 0)
      );
    case 'movement':
      return (data?.inspections_count ?? 0) > 0
        ? data!.inspections_count
        : (data?.movement_out ?? 0) > 0
          ? 1
          : 0;
  }
}

/**
 * Thematic Movement / Livestock Inspection Clearance Choropleth Fill Colors (Indigo Palette).
 * Scaled by total inspection / clearance records filed for this origin barangay.
 * Matches 2D GISMap.tsx: 10+ (#312e81), 6-9 (#4f46e5), 3-5 (#818cf8), 1-2 (#c7d2fe), 0 (#f8fafc).
 */
export function getMovementColor(recordCount: number): string {
  if (recordCount >= 10) return '#312e81'; // 10+ records: Very High (indigo-900)
  if (recordCount >= 6) return '#4f46e5'; // 6–9 records: High (indigo-600)
  if (recordCount >= 3) return '#818cf8'; // 3–5 records: Moderate (indigo-400)
  if (recordCount >= 1) return '#c7d2fe'; // 1–2 records: Low (indigo-200)
  return '#f8fafc'; // 0 records: Baseline (clean slate-50)
}

// Each map layer has its own four-step palette; ratio is the feature's value relative to the layer maximum.
export function getLayerColor(
  layer: MapLayer,
  ratio: number,
  diseaseSubMode: DiseaseSubMode,
  simulationColorMode: SimulationColorMode,
  simulation: SimulatedBarangayState | undefined,
  value?: number,
  data?: BarangayGISData,
): string {
  if (layer === 'movement') {
    return getMovementColor(value ?? 0);
  }

  if (layer === 'disease') {
    if (diseaseSubMode === 'reported') return (data?.disease_cases ?? 0) > 0 ? '#0284c7' : '#94a3b8';
    if (diseaseSubMode === 'simulation') {
      if (simulation && !simulation.hasLivestock && simulation.cases === 0) return '#94a3b8';
      if (simulationColorMode === 'pressure') {
        const pressure = simulation?.transmissionPressure ?? 0;
        if (pressure >= 0.7) return '#991b1b';
        if (pressure >= 0.4) return '#ea580c';
        if (pressure >= 0.2) return '#f59e0b';
        return '#10b981';
      }
      const cases = simulation?.cases ?? 0;
      if (cases >= 6) return '#991b1b';
      if (cases >= 3) return '#ea580c';
      if (cases >= 1) return '#f59e0b';
      return '#10b981';
    }

    // 3-Tier Classification for Disease:
    // Red: Approved disease report
    // Orange: Within Haversine distance monitoring radius
    // Green: No recent report
    const hasApprovedReport =
      (data?.active_cases ?? 0) > 0 ||
      (data?.fmd_active_cases ?? 0) > 0 ||
      data?.disease_risk === 'high' ||
      data?.disease_zone === 'outbreak';
    if (hasApprovedReport) return '#ef4444';

    const isHaversineBuffer =
      Boolean(data?.is_in_monitoring_radius) ||
      data?.disease_risk === 'medium' ||
      data?.disease_zone === 'monitoring_radius';
    if (isHaversineBuffer) return '#f97316';

    return '#10b981';
  }

  const palettes: Record<MapLayer, [string, string, string, string]> = {
    cattle: ['#eaf3e4', '#c5e0a8', '#5a8f4f', '#1a3d15'],
    disease: ['#10b981', '#f97316', '#ea580c', '#ef4444'],
    milk: ['#e0f2fe', '#7dd3fc', '#0284c7', '#0c4a6e'],
    farmer_meat: ['#fef3c7', '#fbbf24', '#ea580c', '#7c2d12'],
    slaughter_yield: ['#fef3c7', '#fbbf24', '#ea580c', '#7c2d12'],
    meat: ['#fef3c7', '#fbbf24', '#ea580c', '#7c2d12'],
    mortality: ['#fee2e2', '#fca5a5', '#ef4444', '#7f1d1d'],
    movement: ['#c7d2fe', '#818cf8', '#4f46e5', '#312e81'],
  };
  const palette = palettes[layer];
  return palette[Math.min(3, Math.floor(Math.min(0.999, ratio) * palette.length))];
}

// Outline coordinates must be raised with the polygon; FeatureCollection's native
// polygon stroke follows the original ground ring, so it can be hidden by the 3D fill.
export function getPolygonRings(geometry: Geometry): number[][][] {
  if (geometry.getType() === 'Polygon') return (geometry as Polygon).getCoordinates();
  if (geometry.getType() === 'MultiPolygon')
    return (geometry as MultiPolygon).getCoordinates().flat();
  return [];
}

// Use an interior point so the name sits inside its barangay instead of at a possibly empty bounds corner.
export function getPolygonLabelAnchor(geometry: Geometry): [number, number] {
  let coordinate: number[] | undefined;
  if (geometry.getType() === 'Polygon') {
    coordinate = (geometry as Polygon).getInteriorPoint().getCoordinates();
  } else if (geometry.getType() === 'MultiPolygon') {
    coordinate = (geometry as MultiPolygon).getInteriorPoints().getCoordinates()[0];
  }
  if (coordinate) return [coordinate[0], coordinate[1]];

  // Fall back to the geometry bounds center for any unexpected polygon geometry type.
  const extent = geometry.getExtent();
  return [(extent[0] + extent[2]) / 2, (extent[1] + extent[3]) / 2];
}

// Convert a layer value into the extrusion height shared by the polygon mesh and its outline.
export function getExtrusionHeight(
  value: number,
  largestMetric: number,
  heightScale: number,
): number {
  const ratio =
    value > 0 && largestMetric > 0
      ? Math.min(1, Math.log1p(value) / Math.log1p(largestMetric))
      : 0;
  return (50 + ratio * 2_200) * heightScale;
}

// Create roof edges and vertical corners from a polygon's rings at its current extrusion height.
export function getBorderPositions(geometry: Geometry, height: number): number[] {
  const positions: number[] = [];
  for (const ring of getPolygonRings(geometry)) {
    for (let index = 0; index < ring.length - 1; index += 1) {
      const [x, y, z = 0] = ring[index];
      const [nextX, nextY, nextZ = 0] = ring[index + 1];
      positions.push(x, y, z + height + 1, nextX, nextY, nextZ + height + 1);
      positions.push(x, y, z, x, y, z + height + 1);
    }
  }
  return positions;
}

// Update a Three.js object's Z scale and matrix together so the renderer sees the new transform.
export function setVerticalScale(object: Object3D, scale: number): void {
  object.scale.setZ(scale);
  object.updateMatrix();
  object.matrixWorldNeedsUpdate = true;
  object.updateMatrixWorld(true);
  if (object.parent) {
    object.parent.matrixWorldNeedsUpdate = true;
    object.parent.updateMatrixWorld(true);
  }
}

// Match a movement shipment's origin string or coordinates to an official Padre Garcia barangay name key.
export function getMovementOriginKey(
  move: MovementRecord,
  barangayKeys: string[],
  barangaysByName: Record<string, BarangayGISData>,
): string | null {
  const origin = (move.origin || '').toLowerCase().trim();
  if (origin) {
    const firstPart = origin.split(',')[0].trim();
    // 1. Exact match with first comma segment or full origin string
    for (const key of barangayKeys) {
      if (firstPart === key || origin === key) return key;
    }
    // 2. Substring match (keys sorted by length descending)
    for (const key of barangayKeys) {
      if (origin.includes(key)) return key;
    }
  }

  // 3. Proximity fallback: match coordinate origin to barangay position
  if (move.from && Number.isFinite(move.from[0]) && Number.isFinite(move.from[1])) {
    const [fromLat, fromLng] = move.from;
    for (const [name, bData] of Object.entries(barangaysByName)) {
      if (bData?.position) {
        const [bLat, bLng] = bData.position;
        if (Math.abs(fromLat - bLat) < 0.005 && Math.abs(fromLng - bLng) < 0.005) {
          return name.toLowerCase();
        }
      }
    }
  }

  return null;
}
