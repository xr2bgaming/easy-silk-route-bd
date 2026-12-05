import { cn } from "../utils/cn";

type LogoProps = {
  light?: boolean;
  compact?: boolean;
  className?: string;
};

export function Logo({ light = false, compact = false, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 48 48"
        className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        role="img"
        aria-label="Easy Silk Route BD monogram"
      >
        <rect width="48" height="48" rx="15" fill={light ? "#F4EFE4" : "#12372C"} />
        <path
          d="M10.5 29.5c4.7-11.8 10.8-12.2 13.6-1.6 2.4 9 8 8.3 13.4-6"
          fill="none"
          stroke={light ? "#12372C" : "#C8A25E"}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="10.8" cy="29.2" r="2.7" fill={light ? "#A94F2D" : "#F4EFE4"} />
        <circle cx="37.2" cy="21.4" r="2.1" fill="#C8A25E" />
        <path
          d="M30.5 12.5h6v6"
          fill="none"
          stroke={light ? "#12372C" : "#F4EFE4"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col justify-center">
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              "font-semibold leading-none",
              compact
                ? "whitespace-nowrap text-[10px] tracking-[0.04em]"
                : "text-[11px] tracking-[0.07em] sm:text-[14px] sm:tracking-[0.12em]",
              light ? "text-silk" : "text-ink"
            )}
          >
            EASY SILK ROUTE
          </span>
          <span
            className={cn(
              "rounded-[3px] px-1 py-0.5 text-[8px] font-bold leading-none tracking-[0.08em]",
              light ? "bg-gold text-ink-deep" : "bg-clay text-white"
            )}
          >
            BD
          </span>
        </span>
        <span
          className={cn(
            "mt-1.5 font-semibold leading-none",
            compact ? "text-[5.5px] tracking-[0.1em]" : "text-[6px] tracking-[0.16em] sm:text-[7.5px] sm:tracking-[0.24em]",
            light ? "text-silk/55" : "text-muted/80"
          )}
        >
          {compact ? "ORDER DESK" : "MADE IN BANGLADESH · SHOP"}
        </span>
      </span>
    </span>
  );
}
