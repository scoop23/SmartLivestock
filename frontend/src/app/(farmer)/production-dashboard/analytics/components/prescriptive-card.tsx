"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { PrescriptiveItem } from "../types";

export function PrescriptiveCard({
  title,
  description,
  recommendations,
}: {
  title: string;
  description: string;
  recommendations: PrescriptiveItem[];
}) {
  if (recommendations.length === 0) return null;

  return (
    <Card className="rounded-3xl border-slate-200/90 bg-white shadow-holo-card overflow-hidden">
      <CardHeader className="pb-3 border-b border-slate-100 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="size-4.5 text-emerald-700" />
              <span>{title}</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 font-medium">
              {description}
            </CardDescription>
          </div>
          <Badge
            variant="outline"
            className="font-mono text-[10px] text-emerald-800 bg-emerald-50 border-emerald-200 w-fit"
          >
            {recommendations.length} Active Action
            {recommendations.length === 1 ? "" : "s"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recommendations.map((rec) => {
            const isHigh = rec.severity === "HIGH";
            const isMedium = rec.severity === "MEDIUM";
            const borderClass = isHigh
              ? "border-l-4 border-l-rose-500 border-slate-200"
              : isMedium
                ? "border-l-4 border-l-amber-500 border-slate-200"
                : "border-l-4 border-l-emerald-500 border-slate-200";
            const badgeClass = isHigh
              ? "bg-rose-100 text-rose-900 border-rose-300"
              : isMedium
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : "bg-emerald-100 text-emerald-900 border-emerald-300";
            const badgeLabel = isHigh
              ? "High Priority"
              : isMedium
                ? "Action Recommended"
                : "Optimal / Opportunity";

            return (
              <div
                key={rec.rule}
                className={`rounded-2xl border bg-white p-4 space-y-3 shadow-2xs ${borderClass}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`font-mono text-[10px] font-bold ${badgeClass}`}
                      >
                        {badgeLabel}
                      </Badge>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                        {rec.category}
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {rec.title}
                    </h4>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/80">
                    {rec.rule}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {rec.reason}
                </p>

                {/* Quantified Live Farm Evidence */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {Object.entries(rec.evidence).map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2 text-xs"
                    >
                      <span className="block text-[10px] font-mono text-slate-500 truncate">
                        {label}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-900 block truncate">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Recommended Action */}
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3 flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-2 flex-1">
                    <div>
                      <span className="font-bold text-emerald-950 block">
                        Recommended Farm Action:
                      </span>
                      <p className="text-emerald-900 font-medium leading-relaxed mt-0.5">
                        {rec.action}
                      </p>
                    </div>
                    {rec.actionHref && rec.actionLabel && (
                      <div>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-7 rounded-lg border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100 text-[11px] font-bold px-2.5"
                        >
                          <Link href={rec.actionHref}>
                            <span>{rec.actionLabel}</span>
                            <ArrowUpRight className="ml-1 size-3.5 text-emerald-700" />
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
