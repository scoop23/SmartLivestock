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
import { formatCalendarDate, localCalendarDateToday } from "@/lib/livestock-age";
import { Calendar, CheckCircle2, Scale, Target } from "lucide-react";
import type React from "react";
import { toast } from "sonner";
import type { LivestockInventoryItem } from "../../livestock-inventory";

export function EditBirthDateDialog({
  open,
  onOpenChange,
  activeItem,
  editBirthDateValue,
  setEditBirthDateValue,
  isPending,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeItem: LivestockInventoryItem;
  editBirthDateValue: string;
  setEditBirthDateValue: (value: string) => void;
  isPending: boolean;
  onSave: (value: string | null) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-white border-slate-100 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Calendar className="size-5 text-emerald-600" />
            <span>Edit Birth Date for {activeItem.tagNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Updating the birth date automatically recalculates the animal&apos;s exact age, life
            stage classification, and breeding timelines.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(editBirthDateValue || null);
          }}
          className="space-y-4 pt-2"
        >
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">Date of Birth</Label>
            <Input
              type="date"
              max={localCalendarDateToday()}
              value={editBirthDateValue}
              onChange={(e) => setEditBirthDateValue(e.target.value)}
              className="h-11 rounded-xl bg-slate-50 border-slate-200"
            />
            <p className="text-[11px] text-slate-500">
              Current record:{" "}
              {activeItem.birthDate ? formatCalendarDate(activeItem.birthDate) : "Not recorded"}
            </p>
          </div>

          {editBirthDateValue && (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-900">
              <p className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-600" />
                Selected: {formatCalendarDate(editBirthDateValue)}
              </p>
              <p className="mt-1 text-emerald-800 text-[11px]">
                Saving this date will update the passport, growth tracking, and gestation analytics.
              </p>
            </div>
          )}

          <DialogFooter className="flex items-center justify-between pt-2">
            {activeItem.birthDate ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditBirthDateValue("");
                  onSave(null);
                }}
                disabled={isPending}
                className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
              >
                Clear Date
              </Button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="rounded-xl text-xs font-bold"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                {isPending ? "Saving..." : "Save Birth Date"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RecordWeightDialog({
  open,
  onOpenChange,
  tagNumber,
  newWeight,
  setNewWeight,
  weighDate,
  setWeighDate,
  weighNotes,
  setWeighNotes,
  weighTargetWeight,
  setWeighTargetWeight,
  isPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tagNumber: string;
  newWeight: string;
  setNewWeight: (value: string) => void;
  weighDate: string;
  setWeighDate: (value: string) => void;
  weighNotes: string;
  setWeighNotes: (value: string) => void;
  weighTargetWeight: string;
  setWeighTargetWeight: (value: string) => void;
  isPending: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-white border-slate-100 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Scale className="size-5 text-emerald-600" />
            <span>Record New Weight for {tagNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Enter the current weight. It will be added to the animal record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-3 text-xs">
          <div className="space-y-1.5">
            <Label className="font-bold text-slate-700">New Live Weight (kg) *</Label>
            <Input
              type="number"
              step="0.1"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="rounded-xl border-slate-300 font-black text-lg h-11"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="font-bold text-slate-700">Weighing Date *</Label>
            <Input
              type="date"
              value={weighDate}
              onChange={(e) => setWeighDate(e.target.value)}
              className="rounded-xl border-slate-300"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="font-bold text-slate-700">Notes</Label>
            <Input
              value={weighNotes}
              onChange={(e) => setWeighNotes(e.target.value)}
              placeholder="e.g. Weigh before morning feeding"
              className="rounded-xl border-slate-300"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <Label className="font-bold text-slate-700">Target Market Weight (kg)</Label>
              <span className="text-[10px] text-slate-400 font-medium">Optional</span>
            </div>
            <Input
              type="number"
              step="0.5"
              value={weighTargetWeight}
              onChange={(e) => setWeighTargetWeight(e.target.value)}
              placeholder="Leave blank if no target market weight"
              className="rounded-xl border-slate-300"
            />
            <p className="text-[11px] text-slate-400">
              Optional market or slaughter benchmark for this animal.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl font-bold text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs"
            >
              {isPending ? "Saving..." : "Save Weight Record"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TargetWeightDialog({
  open,
  onOpenChange,
  activeItemId,
  targetWeight,
  targetWeightInput,
  setTargetWeightInput,
  setTargetWeightOverride,
  setWeighTargetWeight,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeItemId: string | undefined;
  targetWeight: number | null;
  targetWeightInput: string;
  setTargetWeightInput: (value: string) => void;
  setTargetWeightOverride: (value: { id: string; val: number | null }) => void;
  setWeighTargetWeight: (value: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-white border-slate-100 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Target className="size-5 text-emerald-600" />
            <span>Target Market Weight</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Target weight is completely optional. For dairy stock, breeders, or draft animals, you
            can leave this blank.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3 text-xs">
          <div className="space-y-1.5">
            <Label className="font-bold text-slate-700">Target Weight (kg, optional)</Label>
            <Input
              type="number"
              step="0.5"
              placeholder="e.g. 420 (or leave empty)"
              value={targetWeightInput}
              onChange={(e) => setTargetWeightInput(e.target.value)}
              className="rounded-xl border-slate-300 font-bold text-base h-11"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 flex items-center justify-between">
            {targetWeight !== null ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  if (activeItemId && typeof window !== "undefined") {
                    localStorage.removeItem(`livestock_target_weight_${activeItemId}`);
                    setTargetWeightOverride({ id: activeItemId, val: null });
                  }
                  setWeighTargetWeight("");
                  onOpenChange(false);
                  toast.success("Target weight cleared (set to optional).");
                }}
                className="rounded-xl text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs font-bold mr-auto"
              >
                Clear Target
              </Button>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl font-bold text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const val = parseFloat(targetWeightInput);
                  if (!isNaN(val) && val > 0) {
                    if (activeItemId && typeof window !== "undefined") {
                      localStorage.setItem(`livestock_target_weight_${activeItemId}`, String(val));
                      setTargetWeightOverride({ id: activeItemId, val });
                    }
                    setWeighTargetWeight(String(val));
                    toast.success(`Target weight set to ${val} kg.`);
                  } else {
                    if (activeItemId && typeof window !== "undefined") {
                      localStorage.removeItem(`livestock_target_weight_${activeItemId}`);
                      setTargetWeightOverride({ id: activeItemId, val: null });
                    }
                    setWeighTargetWeight("");
                    toast.success("Target weight cleared.");
                  }
                  onOpenChange(false);
                }}
                className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs"
              >
                Save
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
