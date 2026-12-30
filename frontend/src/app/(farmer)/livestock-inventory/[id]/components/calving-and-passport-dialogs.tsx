"use client";

import { LivestockBreedField } from "@/components/livestock-breed-field";
import { Badge } from "@/components/ui/badge";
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
import { printElement } from "@/lib/print-element";
import { Baby, Download, Info, Printer } from "lucide-react";
import Image from "next/image";
import type React from "react";
import type { LivestockInventoryItem } from "../../livestock-inventory";

interface SpeciesTerms {
  eventName: string;
  offspringName: string;
  femaleOffspring: string;
  maleOffspring: string;
  sireName: string;
}

export interface NewCalfData {
  tag: string;
  sex: "FEMALE" | "MALE";
  breed: string;
  birthWeight: string;
  sireTag: string;
  date: string;
  ease: string;
  notes: string;
}

export function CalvingDialog({
  open,
  onOpenChange,
  activeItem,
  terms,
  newCalfData,
  setNewCalfData,
  isPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeItem: LivestockInventoryItem;
  terms: SpeciesTerms;
  newCalfData: NewCalfData;
  setNewCalfData: (data: NewCalfData) => void;
  isPending: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={{ maxWidth: "680px" }}
        className="w-[calc(100vw-1rem)] sm:w-[92vw] sm:max-w-[680px] max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6 bg-white border-slate-100 shadow-2xl"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Baby className="size-5 text-pink-600" />
            <span>
              Record {terms.eventName} for Dam #{activeItem.tagNumber}
            </span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Add newborn {terms.offspringName.toLowerCase()} and birth details to the animal
            records.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-2 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">
                {terms.offspringName} Ear Tag / Identifier
              </Label>
              <Input
                value={newCalfData.tag}
                onChange={(e) => setNewCalfData({ ...newCalfData, tag: e.target.value })}
                placeholder="Auto-generated as NAME-001 when left blank"
                className="rounded-xl border-slate-300"
              />
              <p className="text-[11px] text-slate-500">
                Leave blank to assign the next number in your name-based tag sequence.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">Offspring Gender *</Label>
              <Select
                value={newCalfData.sex}
                onValueChange={(val: "FEMALE" | "MALE") =>
                  setNewCalfData({ ...newCalfData, sex: val })
                }
              >
                <SelectTrigger className="rounded-xl border-slate-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FEMALE">{terms.femaleOffspring}</SelectItem>
                  <SelectItem value="MALE">{terms.maleOffspring}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <LivestockBreedField
            id="profile-offspring-breed"
            species={activeItem.livestockTypeName}
            label="Offspring Breed"
            value={newCalfData.breed}
            onChange={(breed) => setNewCalfData({ ...newCalfData, breed })}
            placeholder={`Select ${activeItem.livestockTypeName} breed`}
            customPlaceholder="Enter crossbreed or other breed"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">Birth Weight (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={newCalfData.birthWeight}
                onChange={(e) => setNewCalfData({ ...newCalfData, birthWeight: e.target.value })}
                placeholder="e.g. 28.5"
                className="rounded-xl border-slate-300"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">{terms.sireName} Tag / Breed Origin</Label>
              <Input
                value={newCalfData.sireTag}
                onChange={(e) => setNewCalfData({ ...newCalfData, sireTag: e.target.value })}
                placeholder="e.g. BULL-2025-09"
                className="rounded-xl border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">Calving / Birth Date *</Label>
              <Input
                type="date"
                max={localCalendarDateToday()}
                value={newCalfData.date}
                onChange={(e) => setNewCalfData({ ...newCalfData, date: e.target.value })}
                className="rounded-xl border-slate-300"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="font-bold text-slate-700">Calving Ease / Delivery</Label>
              <Select
                value={newCalfData.ease}
                onValueChange={(val) => setNewCalfData({ ...newCalfData, ease: val })}
              >
                <SelectTrigger className="rounded-xl border-slate-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal / Unassisted">Normal / Unassisted</SelectItem>
                  <SelectItem value="Assisted by Farmer">Assisted by Farmer</SelectItem>
                  <SelectItem value="Veterinary Intervention">Veterinary Intervention</SelectItem>
                  <SelectItem value="Mild Difficulty">Mild Difficulty</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="font-bold text-slate-700">Birth Notes &amp; Vitality</Label>
            <Input
              value={newCalfData.notes}
              onChange={(e) => setNewCalfData({ ...newCalfData, notes: e.target.value })}
              placeholder="e.g. Vigorous nursing within 1 hour, normal colostrum intake."
              className="rounded-xl border-slate-300"
            />
          </div>

          <DialogFooter className="pt-2 gap-2 sm:gap-0">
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
              className="rounded-xl bg-pink-700 hover:bg-pink-800 text-white font-bold text-xs"
            >
              {isPending ? "Recording..." : `Register ${terms.offspringName}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PassportDialog({
  open,
  onOpenChange,
  activeItem,
  photoUrl,
  avatar,
  speciesImageUrl,
  livestockQrDataUrl,
  livestockQrError,
  latestWeight,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeItem: LivestockInventoryItem;
  photoUrl: string | null;
  avatar: { bgGradient: string; emoji: string };
  speciesImageUrl: string | null;
  livestockQrDataUrl: string;
  livestockQrError: boolean;
  latestWeight: number;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        id="livestock-identity-pass"
        className="sm:max-w-md rounded-3xl p-6 bg-white border-slate-100 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <DialogHeader className="text-center pb-2 border-b border-slate-100">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="size-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-black text-xs shadow-xs">
              PG
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                Municipality of Padre Garcia &bull; Batangas
              </p>
              <p className="text-xs font-black text-slate-900">
                Office of the Municipal Agriculturist (MAO)
              </p>
            </div>
          </div>
          <DialogTitle className="text-base font-black text-slate-900 pt-1">
            Official Livestock Identity Card
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Livestock registry identity; inspection and movement approvals are checked separately
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-slate-50 border border-emerald-200/90 shadow-2xs space-y-1 text-left">
            <div className="flex items-center gap-1.5 font-bold text-emerald-950 text-xs">
              <Info className="size-3.5 text-emerald-700 shrink-0" />
              <span>How this QR Code works:</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              This real QR identifies this individual livestock record. Authorized staff scan it
              with SmartLivestock to retrieve current registry details; the QR itself does not prove
              ownership, health clearance, or movement approval.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-5 bg-gradient-to-b from-slate-50 via-emerald-50/30 to-slate-50 rounded-2xl border-2 border-dashed border-emerald-300/80 text-center relative">
            <div className="mx-auto shrink-0 mb-3">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={activeItem.tagNumber}
                  className="size-16 rounded-2xl object-cover border-2 border-emerald-600 shadow-md mx-auto"
                />
              ) : (
                <div
                  className={`relative size-16 rounded-2xl flex items-center justify-center overflow-hidden text-3xl bg-gradient-to-br border-2 border-emerald-300 shadow-md mx-auto ${avatar.bgGradient}`}
                >
                  {speciesImageUrl ? (
                    <Image
                      src={speciesImageUrl}
                      alt="Carabao"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    avatar.emoji
                  )}
                </div>
              )}
            </div>

            <div className="p-3 bg-white rounded-2xl shadow-md border border-slate-200 mb-2">
              {livestockQrDataUrl ? (
                <Image
                  className="size-36"
                  src={livestockQrDataUrl}
                  width={144}
                  height={144}
                  unoptimized
                  alt={`Livestock identity QR for ${activeItem.tagNumber}`}
                />
              ) : livestockQrError ? (
                <div
                  role="alert"
                  className="flex size-36 items-center justify-center text-center text-xs text-rose-700"
                >
                  QR generation failed. Reopen the ID card to retry.
                </div>
              ) : activeItem.entryType === "INDIVIDUAL" && activeItem.quantity === 1 ? (
                <div className="flex size-36 items-center justify-center text-xs text-slate-500">
                  Preparing QR…
                </div>
              ) : (
                <div className="flex size-36 items-center justify-center text-center text-xs text-slate-500">
                  A QR identity is available for individual animals only.
                </div>
              )}
            </div>

            <p className="font-mono font-black text-base text-slate-900 tracking-wider">
              {activeItem.tagNumber}
            </p>
            <div className="flex items-center gap-1.5 justify-center mt-1">
              {activeItem.status === "APPROVED" ? (
                <Badge className="bg-emerald-600 text-white font-black text-[10px]">
                  ✓ MAO APPROVED
                </Badge>
              ) : activeItem.status === "VERIFIED" ? (
                <Badge className="bg-blue-600 text-white font-black text-[10px]">
                  ✓ SIBAT VERIFIED
                </Badge>
              ) : (
                <Badge className="bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]">
                  PENDING REVIEW
                </Badge>
              )}
              {activeItem.batchCode && (
                <Badge variant="outline" className="text-[10px] font-mono font-bold text-slate-600">
                  Herd: {activeItem.batchCode}
                </Badge>
              )}
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
            <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Species &amp; Breed:</span>
              <span className="font-bold text-slate-900">
                {activeItem.livestockTypeName} &bull; {activeItem.breed}
              </span>
            </div>
            <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Sex &amp; Weight:</span>
              <span className="font-bold text-slate-900">
                {activeItem.sex || "Female"} &bull; {latestWeight} kg
              </span>
            </div>
            <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Last Vaccination:</span>
              <span className="font-bold text-emerald-700">
                {activeItem.lastVaccinationDate || "No Record"}
              </span>
            </div>
            <p className="text-emerald-800 font-bold text-[11px] pt-1 text-center">
              Padre Garcia Municipal Agriculture Office &bull; Livestock Registry Identity Card
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="livestock-id-pass-action rounded-xl font-bold text-xs flex-1"
          >
            Close
          </Button>
          <Button
            type="button"
            disabled={!livestockQrDataUrl}
            variant="outline"
            onClick={() => {
              const link = document.createElement("a");
              link.href = livestockQrDataUrl;
              link.download = `livestock-qr-${activeItem.id}.png`;
              link.click();
            }}
            className="livestock-id-pass-action rounded-xl font-bold text-xs flex-1 gap-1.5"
          >
            <Download className="size-3.5" /> Download QR
          </Button>
          <Button
            type="button"
            disabled={!livestockQrDataUrl}
            onClick={(event) =>
              printElement(event.currentTarget.closest<HTMLElement>("#livestock-identity-pass"))
            }
            className="livestock-id-pass-action rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex-1 gap-1.5 cursor-pointer shadow-sm"
          >
            <Printer className="size-3.5" /> Print Animal ID
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
