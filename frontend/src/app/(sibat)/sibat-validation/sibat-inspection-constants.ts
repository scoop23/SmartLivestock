import type {
  SibatInspectionData,
  SibatValidationRecord,
} from "./sibat-inspection-dialog";

export const INSPECTION_DIALOG_WIDTH =
  "w-[calc(100vw-1rem)] min-w-0 max-w-[calc(100vw-1rem)] sm:w-[calc(100vw-2rem)] sm:max-w-[calc(100vw-2rem)] md:max-w-[calc(100vw-3rem)] lg:max-w-6xl";

export const CLINICAL_SYMPTOMS_LIST = [
  { id: "not_eating", label: "Not Eating / Off-Feed", desc: "Refusing food or water" },
  { id: "fever", label: "High Fever / Hot Ears", desc: "Body temp elevated" },
  { id: "limping", label: "Limping / Weak Legs", desc: "Difficulty standing/walking" },
  { id: "salivating", label: "Excessive Drooling", desc: "Foaming or salivation" },
  { id: "coughing", label: "Coughing / Runny Nose", desc: "Nasal discharge / wheeze" },
  { id: "bloating", label: "Bloated Belly", desc: "Swollen rumen / gas build-up" },
  { id: "wounds", label: "Skin Sores / Blisters", desc: "Hoof, mouth, skin lesions" },
  { id: "weak", label: "Lethargic / Isolated", desc: "Lying down away from herd" },
];

export const SIBAT_DISEASE_PRESETS = [
  "Physical inspection conducted on-farm. Ear tag & animal verified. Mild symptoms confirmed; isolated for observation.",
  "Clinical signs match farmer report. Administered supportive electrolytes and prescribed isolation protocol.",
  "Mouth & hoof vesicles with salivation observed. Suspected Foot and Mouth Disease (FMD) recorded; pen isolation enforced pending MAO review.",
  "Confirmed symptoms of respiratory distress. Advised farmer on shelter ventilation and temporary herd separation.",
  "Discrepancy in recorded ear tag or physical symptoms upon inspection. Requires veterinary re-audit.",
];

export const SIBAT_MORTALITY_PRESETS = [
  "Mortality verified on site. Carcass disinfected with lime and deep pit burial (2m) completed under SIBAT supervision.",
  "Death caused by severe birth complications. No signs of transmissible infectious disease.",
  "Discrepancy in recorded ear tag or animal identity. Requires re-audit.",
];

export const SIBAT_VERIFIED_PRESETS = SIBAT_DISEASE_PRESETS;

export const BIOSECURITY_LABELS: Record<string, string> = {
  NONE: "No additional action",
  PEN_ISOLATION: "Temporary Pen Isolation (7 Days)",
  TREATMENT_PRESCRIBED: "Supportive Treatment Prescribed",
  BIOSECURE_BURIAL: "Biosecure Deep Pit Burial & Lime",
  LAB_SAMPLE_SENT: "Sample Sent to Laboratory",
  CARCASS_SECURED: "Carcass secured pending guidance",
  AREA_DISINFECTED: "Area and equipment disinfected",
  VETERINARY_ESCALATION: "Referred to veterinarian / MAO",
};

export const SEVERITY_LABELS: Record<string, string> = {
  MILD: "Mild (Monitoring Required)",
  MODERATE: "Moderate (Treatment Needed)",
  SEVERE: "Severe (Urgent Intervention)",
  CRITICAL: "Critical / Fatal",
};

export interface SibatInspectionDialogProps {
  record: SibatValidationRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmInspection: (
    recordId: string,
    action: "VERIFIED" | "FLAGGED" | "FALSE_ALARM",
    inspectionData: SibatInspectionData,
  ) => void;
  isSubmitting?: boolean;
  /** Optional read-only presentation for callers without review controls. */
  readOnly?: boolean;
}
