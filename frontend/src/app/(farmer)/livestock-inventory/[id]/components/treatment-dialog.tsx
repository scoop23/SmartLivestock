"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { localCalendarDateToday } from "@/lib/livestock-age";
import { Pill } from "lucide-react";
import type { LivestockInventoryItem } from "../../livestock-inventory";

export function LogTreatmentDialog({
  open,
  onOpenChange,
  activeItem,
  treatmentDate,
  setTreatmentDate,
  treatmentType,
  setTreatmentType,
  medicationName,
  setMedicationName,
  dosage,
  setDosage,
  route,
  setRoute,
  administeredBy,
  setAdministeredBy,
  treatmentReason,
  setTreatmentReason,
  treatmentFollowUpDate,
  setTreatmentFollowUpDate,
  treatmentNotes,
  setTreatmentNotes,
  isPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeItem: LivestockInventoryItem;
  treatmentDate: string;
  setTreatmentDate: (value: string) => void;
  treatmentType: string;
  setTreatmentType: (value: string) => void;
  medicationName: string;
  setMedicationName: (value: string) => void;
  dosage: string;
  setDosage: (value: string) => void;
  route: string;
  setRoute: (value: string) => void;
  administeredBy: string;
  setAdministeredBy: (value: string) => void;
  treatmentReason: string;
  setTreatmentReason: (value: string) => void;
  treatmentFollowUpDate: string;
  setTreatmentFollowUpDate: (value: string) => void;
  treatmentNotes: string;
  setTreatmentNotes: (value: string) => void;
  isPending: boolean;
  onSubmit: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={{ maxWidth: "680px" }}
        className="w-[calc(100vw-1rem)] sm:w-[92vw] sm:max-w-[680px] max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6 bg-white border-slate-100 shadow-2xl"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Pill className="size-5 text-teal-600" />
            <span>Log Treatment for {activeItem?.tagNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Record medication, antibiotic treatments, deworming, or therapeutic care administered to
            this animal.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="space-y-4 pt-2"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold text-slate-700">Treatment Date *</Label>
              <Input
                type="date"
                value={treatmentDate}
                onChange={(e) => setTreatmentDate(e.target.value)}
                max={localCalendarDateToday()}
                className="rounded-xl mt-1 text-xs"
                required
              />
            </div>

            <div>
              <Label className="text-xs font-bold text-slate-700">Treatment Category *</Label>
              <Select value={treatmentType} onValueChange={setTreatmentType}>
                <SelectTrigger className="rounded-xl mt-1 text-xs">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="ANTIBIOTIC">Antibiotic</SelectItem>
                  <SelectItem value="DEWORMER">Dewormer / Anthelmintic</SelectItem>
                  <SelectItem value="VITAMIN_MINERAL">Vitamin / Mineral Supplement</SelectItem>
                  <SelectItem value="VACCINE">Vaccine</SelectItem>
                  <SelectItem value="ANTI_INFLAMMATORY">Anti-inflammatory / Pain</SelectItem>
                  <SelectItem value="TOPICAL_WOUND">Topical / Wound Care</SelectItem>
                  <SelectItem value="HORMONAL">Hormonal Therapy</SelectItem>
                  {["MALE", "M"].includes((activeItem?.sex || "").trim().toUpperCase()) && (
                    <SelectItem value="CASTRATION">Castration / Surgical Neutering</SelectItem>
                  )}
                  <SelectItem value="OTHER">Other Intervention</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              {treatmentType === "CASTRATION" && (
                <div className="mb-3 rounded-xl border border-purple-200 bg-purple-50/80 p-3 text-xs font-medium text-purple-950">
                  <strong className="font-bold block mb-0.5">
                    ⚲ Automatic Steer Status Update
                  </strong>
                  Saving this castration procedure logs the veterinary record and automatically
                  updates {activeItem?.tagNumber || "this animal"}&apos;s sex status to{" "}
                  <strong>Castrated</strong>, removing him from active bull breeding exposure.
                </div>
              )}
              <Label className="text-xs font-bold text-slate-700">Medication / Procedure *</Label>
              <Input
                placeholder="e.g. Penicillin, Ivermectin"
                value={medicationName}
                onChange={(e) => setMedicationName(e.target.value)}
                className="rounded-xl mt-1 text-xs"
                required
              />
            </div>

            <div>
              <Label className="text-xs font-bold text-slate-700">Dosage</Label>
              <Input
                placeholder="e.g. 10 mL, 2 boluses"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="rounded-xl mt-1 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold text-slate-700">Route of Administration</Label>
              <Select value={route} onValueChange={setRoute}>
                <SelectTrigger className="rounded-xl mt-1 text-xs">
                  <SelectValue placeholder="Select route" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="Intramuscular (IM)">Intramuscular (IM)</SelectItem>
                  <SelectItem value="Subcutaneous (SC)">Subcutaneous (SC)</SelectItem>
                  <SelectItem value="Oral (Drench/Bolus)">Oral (Drench/Bolus)</SelectItem>
                  <SelectItem value="Topical / Pour-on">Topical / Pour-on</SelectItem>
                  <SelectItem value="Intravenous (IV)">Intravenous (IV)</SelectItem>
                  <SelectItem value="Intrauterine">Intrauterine</SelectItem>
                  <SelectItem value="Surgical / Physical Procedure">
                    Surgical / Physical Procedure
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-bold text-slate-700">Administered By</Label>
              <Input
                placeholder="e.g. Dr. Santos / Self"
                value={administeredBy}
                onChange={(e) => setAdministeredBy(e.target.value)}
                className="rounded-xl mt-1 text-xs"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-bold text-slate-700">Reason / Diagnosis</Label>
            <Input
              placeholder="e.g. Coughing, routine parasite prevention"
              value={treatmentReason}
              onChange={(e) => setTreatmentReason(e.target.value)}
              className="rounded-xl mt-1 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-bold text-slate-700">Follow-up Date (Optional)</Label>
              <Input
                type="date"
                value={treatmentFollowUpDate}
                onChange={(e) => setTreatmentFollowUpDate(e.target.value)}
                min={localCalendarDateToday()}
                className="rounded-xl mt-1 text-xs"
              />
            </div>

            <div>
              <Label className="text-xs font-bold text-slate-700">Field Notes</Label>
              <Input
                placeholder="Observations, withdrawal period"
                value={treatmentNotes}
                onChange={(e) => setTreatmentNotes(e.target.value)}
                className="rounded-xl mt-1 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs font-bold border-slate-300"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || !medicationName.trim()}
              className="rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white"
            >
              {isPending ? "Logging..." : "Save Treatment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
