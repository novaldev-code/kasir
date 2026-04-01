"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";

type ToastVariant = "success" | "error";

type ToastItem = {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  toast: (input: { title: string; description?: string; variant?: ToastVariant }) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToasterProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const toast = useCallback(
    ({ title, description, variant = "success" }: { title: string; description?: string; variant?: ToastVariant }) => {
      const id = nextId.current++;
      setItems((current) => [...current, { id, title, description, variant }]);
      window.setTimeout(() => {
        setItems((current) => current.filter((item) => item.id !== id));
      }, 3200);
    },
    [],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`pointer-events-auto glass-panel rounded-[1.5rem] p-4 shadow-neon ${
              item.variant === "error" ? "border border-rose-500/30" : "border border-primary/20"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-2xl border border-border/70 bg-background/75 p-2">
                {item.variant === "error" ? (
                  <CircleAlert className="h-5 w-5 text-rose-500" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">{item.title}</p>
                {item.description ? (
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</p>
                ) : null}
              </div>
              <button
                className="rounded-full p-1 text-muted-foreground transition hover:bg-accent/80 hover:text-foreground"
                onClick={() => setItems((current) => current.filter((toastItem) => toastItem.id !== item.id))}
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast harus dipakai di dalam ToasterProvider");
  }

  return context;
}
