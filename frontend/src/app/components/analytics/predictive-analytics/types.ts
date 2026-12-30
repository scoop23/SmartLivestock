export type AnalyticsDomain = "production" | "disease" | "mortality" | "slaughter" | "auction";

// ModelEvaluation holds pooled error scores from rolling forecast windows.
export interface ModelEvaluation {
  name: string;
  model_type: string;
  status: string;
  description: string;
  mae: number | null;
  rmse: number | null;
  r2: number | null;
  test_predictions?: number[];
  future_predictions?: number[];
  is_selected?: boolean;
}

// HistoricalTrendPoint:
// A single monthly ground-truth observation recorded in PostgreSQL.
export interface HistoricalTrendPoint {
  date: string;
  month_label: string;
  actual: number;
}

// EvaluationResponse is the backend contract for rolling forecast comparisons,
// baseline checks, data coverage warnings, and provenance.
export interface EvaluationResponse {
  status: "ready" | "unvalidated" | "insufficient_data" | "error";
  readiness_status?: "NOT_READY" | "READY" | "QUALITY_READY";
  readiness_details?: string;
  quality_observations_threshold?: number;
  historical_start_date?: string;
  historical_end_date?: string;
  baseline_comparison?: "MODEL_BEATS_BASELINE" | "BASELINE_BEST" | "INSUFFICIENT_DATA";
  forecast_source?: "MACHINE_LEARNING" | "NAIVE_BASELINE" | "NONE";
  baseline_model?: string;
  baseline_mae?: number | null;
  selected_model_mae?: number | null;
  forecast_available?: boolean;
  domain?: string;
  scope?: string;
  available_observations?: number;
  required_observations?: number;
  message?: string;
  target?: {
    domain?: string;
    target?: string;
    production_type?: string;
    unit: string;
    frequency?: string;
  };
  data?: {
    total_observations?: number;
    total_monthly_observations?: number;
    total_weekly_observations?: number;
    available_observations?: number;
    required_observations?: number;
    training_observations?: number;
    test_observations?: number;
    is_seeded: boolean;
    seed_marker?: string;
    train_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    test_period?: {
      start_month: string;
      end_month: string;
      observations: number;
      dates?: string[];
      actual_values?: number[];
      months?: string[];
      weeks?: string[];
    };
    future_period?: {
      start_month: string;
      end_month: string;
      dates: string[];
      months: string[];
      horizon_months: number;
    };
    rolling_origin_windows?: number;
    evaluation_horizon_months?: number;
    evaluation_horizon_weeks?: number;
    minimum_required_windows?: number;
    missing_months?: string[];
    missing_month_count?: number;
    missing_week_count?: number;
    is_monthly_series_contiguous?: boolean;
    excluded_incomplete_current_month?: boolean;
    coverage_warning?: string | null;
    historical_trend?: HistoricalTrendPoint[];
  };
  data_provenance?: {
    domain?: string;
    target?: string;
    unit?: string;
    scope?: string;
    total_observations: number;
    historical_start_date?: string;
    historical_end_date?: string;
    train_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    test_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    is_seeded?: boolean;
    seed_marker?: string;
  };
  historical_trend?: HistoricalTrendPoint[];
  selection?: {
    criterion: string;
    selected_model: string;
    baseline_model?: string;
    rationale: string;
  };
  models?: ModelEvaluation[];
  frequency?: "MONTHLY" | "WEEKLY";
  weekday_activity?: Array<{
    weekday: string;
    transaction_count: number;
    heads_sold: number;
    sales_value_php: number;
    synthetic_transactions: number;
  }>;
  weekday_pattern_note?: string;
}

export interface ForecastPoint {
  date: string;
  month_label: string;
  predicted: number;
}

export interface ChartTimelinePoint {
  date: string;
  month_label: string;
  actual: number | null;
  forecast: number | null;
}

export interface MortalityWeatherContext {
  available: boolean;
  provider?: string;
  scope?: string;
  observed_days?: number;
  forecast_days?: number;
  observed_30d?: {
    mean_temperature_c: number | null;
    mean_daily_max_temperature_c: number | null;
    mean_humidity_pct: number | null;
    precipitation_total_mm: number | null;
  };
  forecast_7d?: {
    mean_temperature_c: number | null;
    mean_daily_max_temperature_c: number | null;
    mean_humidity_pct: number | null;
    precipitation_total_mm: number | null;
  };
  message?: string;
}

export interface ForecastResponse {
  status: "ready" | "unvalidated" | "insufficient_data" | "error";
  message?: string;
  readiness_status?: "NOT_READY" | "READY" | "QUALITY_READY";
  readiness_details?: string;
  baseline_comparison?: "MODEL_BEATS_BASELINE" | "BASELINE_BEST" | "INSUFFICIENT_DATA";
  forecast_source?: "MACHINE_LEARNING" | "NAIVE_BASELINE" | "NONE";
  baseline_model?: string;
  baseline_mae?: number | null;
  selected_model_mae?: number | null;
  forecast_available?: boolean;
  domain?: string;
  scope?: string;
  model?: string;
  metrics?: {
    mae: number | null;
    rmse: number | null;
    r2: number | null;
  };
  target?: {
    domain?: string;
    target?: string;
    production_type?: string;
    unit: string;
  };
  metadata?: {
    horizon_months: number;
    horizon_weeks?: number;
    is_seeded: boolean;
    seed_marker?: string;
    last_historical_date: string;
    recent_baseline_avg: number;
    forecast_period_avg: number;
    projected_change_pct: number;
  };
  data_provenance?: {
    domain?: string;
    target?: string;
    unit?: string;
    scope?: string;
    total_observations: number;
    historical_start_date?: string;
    historical_end_date?: string;
    train_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    test_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    is_seeded?: boolean;
    seed_marker?: string;
  };
  evaluation_summary?: {
    criterion: string;
    selected_model: string;
    rationale: string;
  };
  forecast?: ForecastPoint[];
  chart_data?: ChartTimelinePoint[];
  historical_trend?: HistoricalTrendPoint[];
}

// NormalizedPredictiveView:
// The unified frontend view model consumed by the UI across all forecasting domains.
export interface NormalizedPredictiveView {
  domain: AnalyticsDomain;
  scope: string;
  metricLabel: string;
  unit: string;
  unitLabel: string;
  insufficientData: boolean;
  readinessStatus: "NOT_READY" | "READY" | "QUALITY_READY";
  readinessDetails?: string;
  baselineComparison?: "MODEL_BEATS_BASELINE" | "BASELINE_BEST" | "INSUFFICIENT_DATA";
  forecastSource?: "MACHINE_LEARNING" | "NAIVE_BASELINE" | "NONE";
  baselineModel?: string;
  baselineMae?: number | null;
  selectedModelMae?: number | null;
  availableObservations: number;
  requiredObservations: number;
  historicalStartDate?: string;
  historicalEndDate?: string;
  dataProvenance?: {
    domain?: string;
    target?: string;
    unit?: string;
    scope?: string;
    total_observations: number;
    historical_start_date?: string;
    historical_end_date?: string;
    train_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    test_period?: {
      start_month: string;
      end_month: string;
      observations: number;
    };
    is_seeded?: boolean;
    seed_marker?: string;
  };
  message?: string;
  historical: HistoricalTrendPoint[];
  forecast: ForecastPoint[];
  chartData: ChartTimelinePoint[];
  model: string;
  metrics: {
    mae: number | null;
    rmse: number | null;
    r2: number | null;
  };
  candidateModels: ModelEvaluation[];
  selectionRationale?: string;
  selectionCriterion?: string;
  metadata?: {
    horizon_months: number;
    is_seeded: boolean;
    seed_marker?: string;
    last_historical_date: string;
    recent_baseline_avg: number;
    forecast_period_avg: number;
    projected_change_pct: number;
  };
}

export interface DescriptiveData {
  descriptive?: {
    disease?: {
      cases: number;
      affected_heads: number;
      trend: Array<{ month: string; cases: number; affected_heads: number }>;
      by_type: Array<{ name: string; cases: number; affected_heads: number }>;
      by_barangay: Array<{ barangay: string; cases: number; affected_heads: number }>;
    };
    mortality?: {
      records: number;
      deaths: number;
      trend: Array<{ month: string; deaths: number }>;
      by_cause: Array<{ cause: string; deaths: number }>;
      by_barangay: Array<{ barangay: string; records: number; deaths: number }>;
      risk_indicator?: {
        level: "LOW" | "MODERATE" | "ELEVATED";
        trend: "DECREASING" | "STABLE" | "INCREASING";
        recent_3m_deaths: number;
        baseline_3m_expected: number;
        ratio_vs_baseline: number;
        methodology_note: string;
      };
    };
    slaughter?: {
      records: number;
      total_heads: number;
      total_carcass_weight_kg: number;
      avg_carcass_weight_kg_per_head: number;
      by_species: Array<{
        species: string;
        records: number;
        heads: number;
        carcass_weight_kg: number;
      }>;
      monthly_trend: Array<{
        month: string;
        label: string;
        heads: number;
        carcass_weight_kg: number;
      }>;
    };
    sales?: {
      sales: number;
      completed_transfers: number;
      animals: number;
      recorded_value: number | null;
      priced_sales: number;
      average_price: number | null;
      missing_price_transfers: number;
      source: string;
      period_start: string;
      period_end: string;
      by_species: Array<{
        species: string;
        animals: number;
        transactions: number;
        recorded_value_php: number | null;
        priced_transactions: number;
      }>;
      trend: Array<{
        month: string;
        label: string;
        transactions: number | null;
        animals: number | null;
        total_value_php: number | null;
      }>;
    };
  };
}

export const DOMAINS: Array<{
  id: AnalyticsDomain;
  label: string;
  icon: string;
  description: string;
}> = [
  {
    id: "production",
    label: "Production",
    icon: "🥛",
    description: "Commodity outputs: Milk, Farmer Meat, Eggs, Wool",
  },
  {
    id: "disease",
    label: "Disease Surveillance",
    icon: "🦠",
    description: "Epidemiological outbreaks & affected animal head counts",
  },
  {
    id: "mortality",
    label: "Mortality Trend & Risk",
    icon: "⚠️",
    description: "Monthly death estimates and patterns based on municipal records",
  },
  {
    id: "slaughter",
    label: "Slaughterhouse",
    icon: "🥩",
    description: "Abattoir throughput (heads) & meat yield (carcass weight kg)",
  },
  {
    id: "auction",
    label: "Auction & Sales",
    icon: "⚖️",
    description: "Live animal commercial trade throughput & trading volume",
  },
];

export const PRODUCTION_COMMODITIES = [
  {
    type: "MILK",
    unit: "LITERS",
    label: "Milk",
    icon: "🥛",
    desc: "Dairy output in Liters",
  },
  {
    type: "MEAT",
    unit: "KILOGRAMS",
    label: "Meat (Farmer)",
    icon: "🥩",
    desc: "Farmer-reported meat (slaughter=NULL)",
  },
  {
    type: "EGGS",
    unit: "PIECES",
    label: "Eggs",
    icon: "🥚",
    desc: "Layer poultry yield in Pieces",
  },
  {
    type: "WOOL",
    unit: "KILOGRAMS",
    label: "Wool",
    icon: "🧶",
    desc: "Fleece output in Kilograms",
  },
];

export const MODEL_COLORS: Record<string, string> = {
  "Naive Baseline": "#64748b",
  "Seasonal Naive": "#0e7490",
  "Linear Regression": "#2563eb",
  "Random Forest": "#7c3aed",
  ARIMA: "#d97706",
  "Holt-Winters": "#0891b2",
};

export const FRIENDLY_MODEL_NAMES: Record<string, string> = {
  "Naive Baseline": "Simple forecast",
  "Seasonal Naive": "Seasonal pattern",
  "Linear Regression": "Trend-based method",
  "Random Forest": "Pattern-based method",
  ARIMA: "Trend and pattern method",
  "Holt-Winters": "Seasonal trend method",
  "Moving Average (3 periods)": "Recent average",
  "Moving Average (4 weeks)": "Recent average",
  "Seasonal Naive (52 weeks)": "Seasonal pattern",
  "Linear Trend": "Trend method",
};

export function readableModelName(name: string) {
  return FRIENDLY_MODEL_NAMES[name] ?? name;
}

export function readableModelType(type: string) {
  if (type.startsWith("Baseline")) return "Simple pattern";
  if (type.startsWith("Parametric Linear")) return "Trend pattern";
  if (type.startsWith("Nonlinear Ensemble")) return "Pattern-based method";
  if (type.startsWith("Time Series")) return "Trend method";
  if (type === "Exponential Smoothing") return "Seasonal trend method";
  return "Forecast method";
}

// Short labels keep the six-model error charts readable on narrow screens.
export function shortModelLabel(name: string) {
  const labels: Record<string, string> = {
    "Naive Baseline": "Simple forecast",
    "Seasonal Naive": "Seasonal pattern",
    "Linear Regression": "Trend-based method",
    "Random Forest": "Pattern method",
    ARIMA: "Trend and pattern method",
    "Holt-Winters": "Seasonal trend",
  };
  return labels[name] ?? name;
}

export function readableReadinessStatus(status: string) {
  if (status === "QUALITY_READY") return "Enough records for a stronger check";
  if (status === "READY") return "Enough records for an initial check";
  return "More records needed";
}

export const ANALYTICS_TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #a5f3fc",
  borderRadius: "12px",
  boxShadow: "0 12px 28px rgba(8,145,178,0.16)",
  color: "#0f172a",
  fontSize: "12px",
  padding: "8px 12px",
};

export const ANALYTICS_TOOLTIP_CURSOR = {
  stroke: "#0891b2",
  strokeDasharray: "4 4",
  strokeWidth: 1.5,
  fill: "#cffafe",
  fillOpacity: 0.25,
};
