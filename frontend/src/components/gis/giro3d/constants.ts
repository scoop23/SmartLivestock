import type {
  BarangayGISData,
  DiseaseSubMode,
  GISUserScope,
  MapLayer,
  Movement3DDisplayMode,
  MovementRecord,
  SimulationColorMode,
  SimulatedBarangayState,
} from '../types';

// Shared camera coordinates keep the first 3D view and the Reset button consistent.
export const DEFAULT_3D_CAMERA_POSITION = {
  x: 13_492_381.19,
  y: 1_541_389.26,
  z: 14_328.31,
};

// Official geographic bounding extent of the Philippine archipelago in EPSG:3857 (Web Mercator).
// Spans latitude 4.5° N to 21.5° N and longitude 116.0° E to 127.0° E (Luzon, Visayas, Mindanao, Palawan).
export const PHILIPPINES_EXTENT_3857 = {
  minX: 12_913_000,
  maxX: 14_138_000,
  minY: 501_000,
  maxY: 2_452_000,
};

export interface Giro3DBarangayViewProps {
  barangaysByName: Record<string, BarangayGISData>;
  activeLayer: MapLayer;
  diseaseSubMode: DiseaseSubMode;
  simulationColorMode: SimulationColorMode;
  selectedBarangay: BarangayGISData | null;
  onSelectBarangay: (barangay: BarangayGISData) => void;
  resetTrigger: number;
  simulatedStates?: Record<string, SimulatedBarangayState>;
  selectedLivestockType: string;
  userScope?: GISUserScope;
  heightScale: number;
  suppressClickUntilRef: { current: number };
  movements?: MovementRecord[];
  movementLabelRecords?: MovementRecord[];
  selectedMovement?: MovementRecord | null;
  onSelectMovement?: (movement: MovementRecord | null) => void;
  showMovementOverlay?: boolean;
  movementDisplayMode?: Movement3DDisplayMode;
  isTimelineActive?: boolean;
  enableCirclingCamera?: boolean;
  isCircling?: boolean;
  onCirclingChange?: (circling: boolean) => void;
}

export interface AnimatedPulse {
  headMesh: import('three').Mesh;
  haloMesh?: import('three').Mesh;
  trailMeshes: import('three').Mesh[];
  curve: import('three').CubicBezierCurve3;
  speed: number;
  offset: number;
  isSelected?: boolean;
}

export interface AnimatedRing {
  mesh: import('three').Mesh;
  speed: number;
  phase: number;
  maxScale: number;
  baseOpacity?: number;
}
