import { type HTMLAttributes } from "react";

import { cn } from "./utils";

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  circle?: boolean;
};

export function Skeleton({
  circle = false,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse bg-surface-raised",
        circle ? "rounded-full" : "rounded-(--theme-radius-card)",
        className,
      )}
      aria-hidden="true"
      {...props}
    />
  );
}
