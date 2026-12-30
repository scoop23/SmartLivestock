"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ClipboardCheck, HelpCircle, Layers, Tag, Users } from "lucide-react";
import {
  getSpeciesPreset,
  type EntryType,
  type LivestockBatchItem,
} from "../livestock-inventory";

/* ── Inline Information Hover Tooltip ── */
export function InfoTooltip({ text }: { text: string }) {
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="inline-flex items-center justify-center text-slate-400 hover:text-emerald-700 transition-colors p-0.5 rounded cursor-help focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-600 shrink-0"
            aria-label={text}
          >
            <HelpCircle className="size-3.5" />
          </span>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="max-w-xs text-xs font-medium bg-slate-900 text-white p-2.5 rounded-lg shadow-xl leading-relaxed z-[var(--z-popover-dialog)]"
        >
          {text}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export interface BatchAnimalFormRow {
  id: string;
  tagNumber: string;
  ownershipCertificateNumber?: string;
  breed: string;
  sex: "Female" | "Male" | "Castrated" | "";
  weight: string;
  birthDate?: string;
  lastVaccinationDate: string;
}

export interface RegisterLivestockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  livestockTypes: Record<string, number>;
  userBatches?: LivestockBatchItem[];
  existingTags?: string[];
  onSuccess?: () => void;
}

export const initialFormData = {
  entryType: "INDIVIDUAL" as EntryType,
  livestockType: "",
  quantity: 1,
  tagNumber: "",
  isCustomTag: false,
  customTagName: "",
  ownershipCertificateNumber: "",
  purchaseTransferId: "",
  batchId: "",
  batchName: "",
  housingPen: "",
  feedType: "",
  isOtherFeed: false,
  customFeed: "",
  breed: "",
  isOtherBreed: false,
  customBreed: "",
  sex: "",
  birthDate: "",
  weight: "",
  isVaccinated: false,
  lastVaccinationDate: "",
  photoDataUrl: "",
  avatarKey: "cow-brahman",
};

export interface LivestockRegistrationDraft {
  formData: typeof initialFormData;
  batchAnimals: BatchAnimalFormRow[];
  batchPhotoDataUrls?: string[];
  savedAt: string;
}

export function createDefaultBatchAnimals(): BatchAnimalFormRow[] {
  return [];
}

export function resolveBreed(species: string, breed?: string | null) {
  return breed?.trim() || getSpeciesPreset(species).commonBreeds?.[0] || "Standard";
}

export function getSpeciesIllustration(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("cattle") || lower.includes("cow")) return "🐂";
  if (lower.includes("swine") || lower.includes("pig")) return "🐖";
  if (lower.includes("sheep")) return "🐑";
  if (lower.includes("carabao") || lower.includes("buffalo")) return "🐃";
  if (lower.includes("goat")) return "🐐";
  if (lower.includes("poultry") || lower.includes("chicken")) return "🐔";
  return "🏷️";
}

export const WIZARD_STEPS = [
  {
    step: 1,
    title: "Livestock Species",
    shortTitle: "Livestock Species",
    bannerSubtitle: "Add an animal or a group of animals to your livestock.",
    icon: Tag,
    optional: false,
  },
  {
    step: 2,
    title: "Herd Profile (optional)",
    shortTitle: "Herd Profile",
    bannerSubtitle: "Assign an identifiable herd name and housing details.",
    icon: Layers,
    optional: true,
  },
  {
    step: 3,
    title: "Individual Livestock Details",
    shortTitle: "Animal Details",
    bannerSubtitle: "Edit individual tags, breed, sex, weight, and vaccination per animal.",
    icon: Users,
    optional: false,
  },
  {
    step: 4,
    title: "Review & Submit",
    shortTitle: "Review & Submit",
    bannerSubtitle: "Please check the details before submitting.",
    icon: ClipboardCheck,
    optional: false,
  },
] as const;
