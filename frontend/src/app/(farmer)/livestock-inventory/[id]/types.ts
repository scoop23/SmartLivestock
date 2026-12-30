export const PRODUCTION_TYPE_CODES = {
  milk: "MILK",
  meat: "MEAT",
  eggs: "EGGS",
  wool: "WOOL",
} as const;

export interface WeightLog {
  id?: number;
  date: string;
  weight: number;
  gain: number;
  adg: number;
  notes: string;
}

export interface ProductionLog {
  id: number;
  date: string;
  type: string;
  quantity: number;
  unit: string;
  status: string;
  notes: string;
}

export interface ApiProductionRecord {
  id: number;
  barangay_name?: string | null;
  farmer_name?: string;
  livestock: number;
  livestock_type_name?: string | null;
  production_type?: string;
  quantity: string | number;
  unit: string;
  record_date: string;
  notes?: string;
  status: string;
  review_remarks?: string | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  created_at: string;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  if (!data || typeof data !== "object") return fallback;

  const messages = Object.values(data as Record<string, unknown>)
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter((value): value is string => typeof value === "string");
  return messages.join(" ") || fallback;
}

export interface ApiWeightRecord {
  id: number;
  livestock: number;
  tag_number?: string;
  weight: string | number;
  weighing_date: string;
  notes?: string;
  created_at: string;
}

export interface ApiBreedingRecord {
  id: number;
  dam: number;
  breeding_date: string;
  breeding_type: string;
  expected_due_date?: string | null;
  status: "PENDING_CHECK" | "PREGNANT" | "CALVED" | "OPEN" | string;
  sire_tag_or_code?: string;
  notes?: string;
}

export interface ApiFeedingRecord {
  id: number;
  livestock?: number | null;
  feeding_date: string;
  feed_type: string;
  feed_name?: string;
  quantity_kg: string | number;
  feeding_time?: string;
  notes?: string;
}

export interface ApiDiseaseCase {
  id: number;
  livestock: number;
  name: string;
  affected_count: number;
  record_date?: string | null;
  status: string;
  review_remarks?: string | null;
  created_at: string;
}
