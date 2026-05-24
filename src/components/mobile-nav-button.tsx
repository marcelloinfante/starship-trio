import { type ButtonHTMLAttributes, type ReactNode } from "react";

import { cn } from "./utils";

type MobileNavButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  icon: ReactNode;
  label: string;
};

export function MobileNavButton({
  active = false,
  className,
  icon,
  label,
  type = "button",
  ...props
}: MobileNavButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-(--theme-radius-card) px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed",
        active ? "text-accent" : "text-muted hover:text-foreground",
        className,
      )}
      aria-pressed={active}
      {...props}
    >
      <span className="text-base leading-none">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
