import type { ReactNode } from "react";
import { STATUS_META, type OrderStatus } from "../../data/orders";
import { cn } from "../../utils/cn";
import { Icon, type IconName } from "../Icons";

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.06em]",
        meta.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: IconName;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4 sm:p-5",
        accent ? "border-ink bg-ink text-silk" : "border-line bg-white/70 text-ink"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-[8.5px] font-bold uppercase tracking-[0.14em]", accent ? "text-silk/55" : "text-muted")}>
          {label}
        </p>
        <span
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
            accent ? "bg-gold/20 text-gold" : "bg-silk text-clay"
          )}
        >
          <Icon name={icon} className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className={cn("mt-2 font-display text-[28px] leading-none tracking-tight sm:text-[32px]", accent ? "text-silk" : "text-ink")}>
        {value}
      </p>
      {hint && (
        <p className={cn("mt-1.5 text-[9px] leading-snug", accent ? "text-silk/45" : "text-muted")}>{hint}</p>
      )}
    </div>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow text-clay">
          <span className="eyebrow-dot" />
          {eyebrow}
        </p>
        <h1 className="display-heading mt-2 text-[30px] leading-none text-ink sm:text-[36px]">{title}</h1>
        <p className="mt-1.5 max-w-[560px] text-[10.5px] leading-relaxed text-muted">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-ink/20 bg-white/50 px-6 py-12 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-silk text-muted">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <p className="mt-3 text-[13px] font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-[320px] text-[10.5px] leading-relaxed text-muted">{text}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function AdminButton({
  children,
  onClick,
  icon,
  tone = "ghost",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  icon?: IconName;
  tone?: "primary" | "ghost" | "danger";
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-semibold transition-colors",
        tone === "primary" && "border-ink bg-ink text-white hover:bg-forest",
        tone === "ghost" && "border-line bg-white/70 text-ink hover:border-ink/40 hover:bg-white",
        tone === "danger" && "border-clay/25 bg-clay/5 text-clay hover:bg-clay/10"
      )}
    >
      {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
}
