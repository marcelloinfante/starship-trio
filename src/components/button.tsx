import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { cn } from "./utils";

type ButtonVariant = "solid" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: "sm" | "md" | "lg";
  children: ReactNode;
};

const sizeClassMap: Record<ButtonSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-5 py-3 text-base sm:text-lg",
  lg: "px-6 py-3.5 text-lg",
};

const variantClassMap: Record<ButtonVariant, string> = {
  solid:
    "bg-accent text-background hover:bg-highlight disabled:bg-accent/40 disabled:text-background",
  outline:
    "border border-border-subtle text-foreground hover:bg-surface-raised disabled:text-muted",
  ghost: "text-foreground hover:bg-surface-raised disabled:text-muted",
};

const iconSizeClassMap: Record<NonNullable<IconButtonProps["size"]>, string> = {
  sm: "size-9 text-sm",
  md: "size-11 text-base",
  lg: "size-12 text-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, size = "md", variant = "solid", type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 rounded-(--theme-radius-pill) font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed",
          sizeClassMap[size],
          variantClassMap[variant],
          className,
        )}
        {...props}
      />
    );
  },
);

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { className, size = "md", type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex cursor-pointer shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface text-foreground transition duration-200 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:text-muted",
          iconSizeClassMap[size],
          className,
        )}
        {...props}
      />
    );
  },
);
