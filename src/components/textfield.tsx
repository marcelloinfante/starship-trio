import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "./utils";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  hint?: string;
  label?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    { className, error, hint, label, leadingIcon, trailingIcon, id, ...props },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const describedBy = error
      ? `${fieldId}-error`
      : hint
        ? `${fieldId}-hint`
        : undefined;

    return (
      <label className="block w-full">
        {label ? (
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            {label}
          </span>
        ) : null}

        <span
          className={cn(
            "flex items-center gap-3 rounded-(--theme-radius-pill) border bg-surface px-4 py-3 text-foreground transition focus-within:ring-2 focus-within:ring-accent/70 focus-within:ring-offset-2 focus-within:ring-offset-background",
            error
              ? "border-accent"
              : "border-border-subtle focus-within:border-accent",
          )}
        >
          {leadingIcon ? (
            <span className="text-muted">{leadingIcon}</span>
          ) : null}
          <input
            ref={ref}
            id={fieldId}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted sm:text-lg",
              className,
            )}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            {...props}
          />
          {trailingIcon ? (
            <span className="text-muted">{trailingIcon}</span>
          ) : null}
        </span>

        {error ? (
          <span id={describedBy} className="mt-2 block text-sm text-accent">
            {error}
          </span>
        ) : hint ? (
          <span id={describedBy} className="mt-2 block text-sm text-muted">
            {hint}
          </span>
        ) : null}
      </label>
    );
  },
);
