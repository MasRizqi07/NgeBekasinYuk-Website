"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const widths = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
  className,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? id : undefined}
      aria-label={title ? undefined : "Pilihan"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
      className={cn(
        "fixed mx-auto mt-auto mb-0 sm:my-auto w-full max-h-[92dvh] rounded-t-3xl sm:rounded-2xl bg-surface-card text-on-surface backdrop:bg-black/60 open:flex open:flex-col shadow-2xl",
        widths[maxWidth],
        className,
      )}
    >
      {isOpen && (
        <>
          <div className="p-4 border-b border-surface-border flex gap-2 justify-between items-center">
            <div>
              {title && (
                <h2 id={id} className="text-lg font-bold">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-text-secondary">{description}</p>
              )}
            </div>
            <button
              type="button"
              className="grid place-items-center rounded-full hover:bg-surface-subtle"
              onClick={onClose}
              aria-label="Tutup modal"
            >
              <X aria-hidden size={20} />
            </button>
          </div>
          <div className="p-5 overflow-y-auto overscroll-contain">
            {children}
          </div>
        </>
      )}
    </dialog>
  );
}

export default Modal;
