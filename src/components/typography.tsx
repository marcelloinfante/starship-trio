import { type ComponentPropsWithoutRef, type ElementType } from "react";

import { cn } from "./utils";

type TypographyVariant = "title" | "subtitle" | "body";
type TypographyTone = "default" | "muted" | "accent";

type TypographyProps<T extends ElementType> = {
  as?: T;
  variant?: TypographyVariant;
  tone?: TypographyTone;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

const defaultElementMap: Record<TypographyVariant, ElementType> = {
  title: "h1",
  subtitle: "h2",
  body: "p",
};

const variantClassMap: Record<TypographyVariant, string> = {
  title:
    "text-[40px] font-bold leading-[1.05] tracking-tight text-foreground sm:text-[48px]",
  subtitle: "text-xl font-medium leading-7 text-foreground sm:text-2xl",
  body: "text-base leading-7 text-foreground sm:text-lg",
};

const toneClassMap: Record<TypographyTone, string> = {
  default: "text-foreground",
  muted: "text-muted",
  accent: "text-accent",
};

export function Typography<T extends ElementType = "p">({
  as,
  variant = "body",
  tone = "default",
  className,
  ...props
}: TypographyProps<T>) {
  const Component = as ?? defaultElementMap[variant];

  return (
    <Component
      className={cn(variantClassMap[variant], toneClassMap[tone], className)}
      {...props}
    />
  );
}
