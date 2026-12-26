import { type HTMLAttributes } from "react";

import { cn } from "./utils";

type CardPadding = "none" | "md" | "lg";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
  padding?: CardPadding;
};

const paddingClassMap: Record<CardPadding, string> = {
  none: "",
  md: "p-5",
  lg: "p-6 sm:p-8",
};

export function Card({
  interactive = false,
  padding = "md",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-(--theme-radius-card) border border-border-subtle bg-surface-card text-foreground shadow-[0_18px_40px_rgba(0,4,8,0.28)]",
        paddingClassMap[padding],
        interactive &&
          "transition duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_24px_50px_rgba(0,4,8,0.36)]",
        className,
      )}
      {...props}
    />
  );
}
