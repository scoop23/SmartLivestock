import { Beef, Egg, HeartHandshake, Milk, Package, Wheat } from "lucide-react";
import type { ProductionType } from "../production-analytics";
import type React from "react";

export const TYPE_ICON = {
  milk: Milk,
  meat: Beef,
  eggs: Egg,
  wool: Package,
} satisfies Record<ProductionType, typeof Milk>;

export interface BreedingAnalytics {
  total_records: number;
  active_gestations: number;
  due_soon: number;
  pending_check_count: number;
  estimated_due_soon: number;
  calved_count: number;
  open_count: number;
  conception_rate_pct: number | null;
  by_type: {
    artificial_insemination: number;
    natural_service: number;
    embryo_transfer: number;
  };
}

export interface BreedingItem {
  id: number;
  dam: number;
  dam_tag?: string;
  breeding_date: string;
  breeding_type: string;
  sire_tag_or_code: string;
  technician_or_inseminator: string;
  expected_due_date?: string;
  days_until_due?: number | null;
  gestation_progress_pct?: number;
  status: string;
  notes: string;
}

export interface FeedingAnalytics {
  total_feed_kg: number;
  total_cost_php: number;
  current_month_feed_kg: number;
  current_month_cost_php: number;
  by_feed_type: Record<
    string,
    {
      label: string;
      quantity_kg: number;
      cost_php: number;
      logs_count: number;
    }
  >;
  daily_trend: Array<{
    date: string;
    quantity_kg: number;
    cost_php: number;
  }>;
}

export interface MilkForecastResponse {
  status: "READY" | "NOT_READY";
  data_source:
    | "farmer_recorded_livestock_logs"
    | "approved_livestock_records"
    | "synthetic_demo";
  demonstration_available?: boolean;
  livestock: {
    id: number;
    tag_number: string;
    livestock_type: string;
    breed: string | null;
    sex: string | null;
    age_years: number | null;
    days_since_calving: number | null;
  };
  observation_count: number;
  observation_unit?: string;
  missing_calendar_intervals?: number;
  missing_calendar_days?: number;
  missing_calendar_dates?: string[];
  missing_calendar_dates_truncated?: boolean;
  minimum_history_required: number;
  horizon_days: number;
  history: Array<{ date: string; milk_liters: number }>;
  forecast: Array<{ date: string; expected_liters: number }>;
  selected_model?: string;
  baseline_model?: string;
  features_used: string[];
  reason?: string;
  limitations: string;
  evaluation: null | {
    methodology: string;
    train_samples: number;
    test_samples: number;
    results: Array<{ name: string; mae: number; rmse: number; r2: number | null }>;
  };
  weather: {
    provider: string;
    location_source: string;
    location_name?: string | null;
    available: boolean;
    used_in_forecast: boolean;
    message: string | null;
    timeline?: Array<{
      date: string;
      temperature_c: number | null;
      humidity_pct: number | null;
      precipitation_mm: number | null;
    }>;
  };
}

export function calculateThi(
  temperatureC: number | null | undefined,
  humidity: number | null | undefined,
) {
  if (temperatureC == null || humidity == null) return null;
  const temperatureF = (temperatureC * 9) / 5 + 32;
  return temperatureF - (0.55 - 0.0055 * humidity) * (temperatureF - 58);
}

export function thiColor(thi: number | null) {
  if (thi == null) return "#cbd5e1";
  if (thi < 60) return "#3b82f6";
  if (thi < 68) return "#22c55e";
  if (thi < 72) return "#eab308";
  if (thi < 80) return "#f97316";
  return "#ef4444";
}

export const FEED_TYPE_LABELS: Record<string, string> = {
  FORAGE: "Fresh Forage & Grass",
  SILAGE_HAY: "Silage & Hay",
  CONCENTRATE: "Concentrate & Mash",
  BYPRODUCTS: "Agricultural Byproducts",
  MINERALS: "Minerals & Supplements",
};

export type AnalyticsDomain = "milk" | "meat" | "breeding" | "feeding";

export const DOMAIN_META: Record<
  AnalyticsDomain,
  {
    title: string;
    badge: string;
    badgeClass: string;
    iconComponent: typeof Milk;
    iconClass: string;
    description: string;
  }
> = {
  milk: {
    title: "Milk production",
    badge: "Dairy Sector",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    iconComponent: Milk,
    iconClass: "size-6 sm:size-7 text-emerald-700 shrink-0",
    description:
      "Daily milking session yields, supervised ML out-of-sample forecaster with Open-Meteo weather features, and 6-month dairy revenue trajectory.",
  },
  meat: {
    title: "Meat yield",
    badge: "Meat & Biomass",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    iconComponent: Beef,
    iconClass: "size-6 sm:size-7 text-amber-700 shrink-0",
    description:
      "Recorded meat yields, live herd biomass, official DA carcass dressing percentage calculations, and 6-month meat output trajectory.",
  },
  breeding: {
    title: "Breeding & Insemination",
    badge: "Reproduction",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    iconComponent: HeartHandshake,
    iconClass: "size-6 sm:size-7 text-sky-700 shrink-0",
    description:
      "Active gestations, expected calving countdowns (≤30 days), artificial insemination vs natural bull service, and pregnancy success rates.",
  },
  feeding: {
    title: "Feeding & Rations",
    badge: "Nutrition & Cost",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    iconComponent: Wheat,
    iconClass: "size-6 sm:size-7 text-emerald-700 shrink-0",
    description:
      "Herd daily feed intake trends, 14-day rolling averages, ration category breakdowns, and cumulative feed expenditure tracking.",
  },
};

export interface PrescriptiveItem {
  rule: string;
  category: string;
  severity: "HIGH" | "MEDIUM" | "OPTIMAL";
  title: string;
  reason: string;
  evidence: Record<string, string | number>;
  action: string;
  actionHref?: string;
  actionLabel?: string;
}

export type DomainConfigEntry = {
  title: string;
  badge: string;
  badgeClass: string;
  icon: React.ReactNode;
  description: string;
};
