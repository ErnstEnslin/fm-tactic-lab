"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

/** Radix manages focus and Escape. The hidden title names the dialog for screen readers. */
export function SheetContent({ children }: { children: ReactNode }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-20 bg-black/70" />
      <Dialog.Content
        aria-describedby={undefined}
        className="fixed inset-y-0 left-0 z-30 w-72 max-w-[95vw] overflow-auto bg-sidebar p-4"
      >
        <Dialog.Title className="sr-only">Navigation</Dialog.Title>
        <Dialog.Close
          className="absolute right-3 top-4 grid size-11 place-items-center rounded-lg hover:bg-muted"
          aria-label="Close menu"
        >
          <X size={20} />
        </Dialog.Close>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
