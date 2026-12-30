export type PeriodTotals = {
  reports: number;
  affected_heads?: number;
  deaths?: number;
  distinct_identified_livestock: number;
  distinct_herds: number;
  farms: number;
  barangays: number;
};

export type SurveillanceResponse = {
  as_of: string;
  periods: {
    latest_complete_week: { start: string; end: string };
    preceding_complete_week: { start: string; end: string };
    last_14_days: { start: string; end: string; is_partial: boolean };
    last_30_days: { start: string; end: string; is_partial: boolean };
  };
  disease: {
    latest_complete_week: PeriodTotals;
    preceding_complete_week: PeriodTotals;
    last_14_days: PeriodTotals;
    last_30_days: PeriodTotals;
    daily_last_14_days: { date: string; reports: number; value: number }[];
    weekly_reported_affected_heads: {
      start: string;
      end: string;
      reports: number;
      value: number;
    }[];
    by_recorded_classification_30_days: {
      classification: string;
      reports: number;
      affected_heads: number;
    }[];
    clinical_status_counts_30_days: Record<string, number>;
    alert: {
      level: "NORMAL" | "WATCH" | "ELEVATED" | "INSUFFICIENT_DATA";
      explanation: string;
    };
    undated_approved_reports_excluded: number;
  };
  mortality: {
    latest_complete_week: PeriodTotals;
    preceding_complete_week: PeriodTotals;
    last_14_days: PeriodTotals;
    last_30_days: PeriodTotals;
    daily_last_14_days: { date: string; reports: number; value: number }[];
    weekly_reported_deaths: {
      start: string;
      end: string;
      reports: number;
      value: number;
    }[];
    by_recorded_cause_30_days: { cause: string; reports: number; deaths: number }[];
    identified_animals_last_30_days: number;
    population_denominator: number;
    rate_percent: number | null;
    rate_method: string;
    alert: {
      level: "NORMAL" | "WATCH" | "ELEVATED" | "INSUFFICIENT_DATA";
      explanation: string;
    };
    undated_approved_reports_excluded: number;
  };
  associations: {
    window_days: number;
    count_by_relationship: Record<string, number>;
    events: {
      mortality_record: string;
      mortality_date: string;
      recorded_cause: string;
      disease_record: string;
      disease_date: string;
      recorded_classification: string;
      days_between: number;
      relationship: string;
      disease_farmer?: string | null;
      mortality_farmer?: string | null;
      disease_barangay?: string | null;
      mortality_barangay?: string | null;
      interpretation: string;
    }[];
    truncated: boolean;
  };
  barangays_last_30_days: {
    barangay_id: number;
    barangay: string;
    disease_reports: number;
    affected_heads: number;
    mortality_reports: number;
    deaths: number;
  }[];
  herds_last_30_days: {
    batch_id: number;
    batch_code: string;
    disease_reports: number;
    affected_heads: number;
    mortality_reports: number;
    deaths: number;
  }[];
  data_quality: Record<string, string>;
  historical_backtest: {
    status: string;
    usable_evaluation_periods: number;
    reason: string;
  };
  monthly_forecast_comparison: {
    status: string;
    baseline: string;
    enhanced_model_adopted: boolean;
    evaluation_periods: number;
    mae: number | null;
    rmse: number | null;
    prediction_coverage: number | null;
    reason: string;
  };
};

export type DailyTelemetryRow = {
  date: string;
  label: string;
  diseaseReports: number;
  affectedHeads: number;
  mortalityReports: number;
  deaths: number;
};

export type WeeklyTelemetryRow = {
  start: string;
  end: string;
  label: string;
  diseaseReports: number;
  affectedHeads: number;
  mortalityReports: number;
  deaths: number;
};

export const formatNumber = (value: number) => value.toLocaleString("en-PH");

export const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const alertMeta: Record<
  string,
  { badge: string; meaning: string; nextStep: string }
> = {
  NORMAL: {
    badge: "Stable or Lower",
    meaning:
      "Recorded disease reports or deaths are stable or lower than the previous complete week.",
    nextStep:
      "Continue routine animal health checks and keep barangay records up to date.",
  },
  WATCH: {
    badge: "More Reports",
    meaning:
      "Disease reports or recorded deaths increased this week; verify the records.",
    nextStep:
      "Ask assigned field staff to check how animals are recovering and whether guidance is being followed.",
  },
  ELEVATED: {
    badge: "Large Increase",
    meaning:
      "There were at least twice as many records, and at least two more, than in the previous full week. This is a signal to check the reports, not proof of an outbreak.",
    nextStep: "Ask livestock inspectors to check these reports and visit the farms.",
  },
  INSUFFICIENT_DATA: {
    badge: "Not Enough Records",
    meaning:
      "No approved disease reports or recorded deaths were counted in either week. Check whether reports are still being reviewed.",
    nextStep: "Ask local staff whether reports are waiting for review.",
  },
};

export const BARANGAY_CHART_COLORS = [
  "#e11d48",
  "#0d9488",
  "#4f46e5",
  "#d97706",
  "#2563eb",
  "#059669",
  "#7c3aed",
];

export const clinicalStatusLabel: Record<string, string> = {
  NOT_RECORDED: "Resolution not recorded",
  OPEN: "Awaiting follow-up",
  RECOVERED: "Recovered",
  CLOSED: "Closed",
};
