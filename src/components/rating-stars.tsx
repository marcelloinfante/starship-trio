import { cn } from "./utils";

type RatingStarsProps = {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClassMap: Record<NonNullable<RatingStarsProps["size"]>, string> = {
  sm: "size-3.5",
  md: "size-4.5",
  lg: "size-5",
};

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={className}
      fill="currentColor"
    >
      <path d="M10 1.75 12.52 6.86l5.64.82-4.08 3.97.96 5.61L10 14.61l-5.04 2.65.96-5.61-4.08-3.97 5.64-.82L10 1.75Z" />
    </svg>
  );
}

export function RatingStars({
  className,
  max = 5,
  size = "md",
  value,
}: RatingStarsProps) {
  const normalized = Math.max(0, Math.min(value, max));

  return (
    <div
      className={cn("inline-flex items-center gap-1 text-highlight", className)}
      aria-label={`Rating: ${normalized} out of ${max}`}
      role="img"
    >
      {Array.from({ length: max }, (_, index) => {
        const fill = Math.max(0, Math.min(normalized - index, 1));

        return (
          <span key={index} className="relative inline-flex text-border-subtle">
            <StarIcon className={sizeClassMap[size]} />
            <span
              className="absolute inset-0 overflow-hidden text-highlight"
              style={{ width: `${fill * 100}%` }}
            >
              <StarIcon className={sizeClassMap[size]} />
            </span>
          </span>
        );
      })}
    </div>
  );
}
