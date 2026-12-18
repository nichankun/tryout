"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface FilterMenuOption {
  value: string;
  label: string;
}

interface FilterMenuProps {
  ariaLabel: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly FilterMenuOption[];
  icon?: LucideIcon;
  triggerClassName?: string;
}

export function FilterMenu({
  ariaLabel,
  value,
  onValueChange,
  options,
  icon: Icon,
  triggerClassName,
}: FilterMenuProps) {
  const selectedLabel = options.find((opt) => opt.value === value)?.label ?? options[0]?.label ?? "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className={cn(
            "inline-flex h-9 items-center justify-between gap-2 rounded-xl border border-sky-100 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs outline-none transition-colors hover:border-sky-200 hover:bg-[#F7FBFE] focus-visible:border-[#269DD8] focus-visible:ring-2 focus-visible:ring-[#269DD8]/20",
            triggerClassName,
          )}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            {Icon ? <Icon className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" /> : null}
            <span className="truncate">{selectedLabel}</span>
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-auto min-w-44 rounded-xl border border-sky-100 bg-white p-1 shadow-[0_14px_34px_-18px_rgba(18,112,160,0.35)] ring-0"
      >
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="cursor-pointer rounded-lg px-2.5 py-2 pr-8 text-xs font-medium text-slate-700 focus:bg-[#F7FBFE] focus:text-[#1270A0]"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
