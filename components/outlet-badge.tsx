"use client";

import { type OutletType } from "@/types";
import { strings } from "@/lib/strings";
import { useLang } from "@/contexts/lang-context";

interface OutletBadgeProps {
  outlet: { name: string; outlet_type: OutletType };
  showType?: boolean;
}

export function OutletBadge({ outlet, showType = true }: OutletBadgeProps) {
  const lang = useLang();
  const typeLabel = strings.outletType[outlet.outlet_type]?.[lang] ?? outlet.outlet_type;

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-slate">
      <span className="font-medium text-navy">{outlet.name}</span>
      {showType && (
        <span className="rounded-full bg-teal-light px-2 py-0.5 text-[11px] font-medium text-teal">
          {typeLabel}
        </span>
      )}
    </span>
  );
}
