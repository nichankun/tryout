"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface FloatingPackageDialogProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function FloatingPackageDialog({ title, description, children }: FloatingPackageDialogProps) {
  const router = useRouter();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) router.back();
      }}
    >
      <DialogContent
        aria-describedby="package-dialog-description"
        className="max-w-xl border-0 bg-transparent p-0 shadow-none"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription id="package-dialog-description" className="sr-only">
          {description}
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
