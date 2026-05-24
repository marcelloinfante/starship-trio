import { Button } from "./button";
import { cn } from "./utils";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  className?: string;
};

type PageItem = number | "ellipsis";

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push("ellipsis");
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    items.push(page);
  }

  if (windowEnd < totalPages - 1) {
    items.push("ellipsis");
  }

  items.push(totalPages);

  return items;
}

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M15 6 9 12l6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Pagination({
  className,
  currentPage,
  onNext,
  onPageChange,
  onPrevious,
  totalPages,
}: PaginationProps) {
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;
  const pageItems = getPageItems(currentPage, totalPages);

  return (
    <nav
      className={cn(
        "flex flex-wrap items-center justify-center gap-2 text-sm text-muted",
        className,
      )}
      aria-label="Results pages"
    >
      <Button
        variant="ghost"
        size="sm"
        disabled={!canGoPrevious}
        aria-label="Go to previous page"
        onClick={
          onPrevious ??
          (onPageChange ? () => onPageChange(currentPage - 1) : undefined)
        }
      >
        <ChevronLeftIcon />
        <span className="sr-only">{"< "}</span>
        <span>Previous</span>
      </Button>

      {pageItems.map((item, index) => {
        if (item === "ellipsis") {
          return (
            <span
              key={`ellipsis-${index}`}
              className="px-2 py-1 text-muted"
              aria-hidden="true"
            >
              ...
            </span>
          );
        }

        const active = item === currentPage;

        return (
          <button
            key={item}
            type="button"
            onClick={onPageChange ? () => onPageChange(item) : undefined}
            className={cn(
              "min-w-9 cursor-pointer rounded-(--theme-radius-pagination) border px-3 py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed",
              active
                ? "border-border-subtle text-foreground"
                : "border-transparent text-muted hover:border-border-subtle hover:bg-surface-raised hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
            aria-label={
              active ? `Page ${item}, current page` : `Go to page ${item}`
            }
            disabled={!onPageChange}
          >
            {item}
          </button>
        );
      })}

      <Button
        variant="ghost"
        size="sm"
        disabled={!canGoNext}
        aria-label="Go to next page"
        onClick={
          onNext ??
          (onPageChange ? () => onPageChange(currentPage + 1) : undefined)
        }
      >
        <span>Next</span>
        <span className="sr-only">{" >"}</span>
        <ChevronRightIcon />
      </Button>
    </nav>
  );
}
