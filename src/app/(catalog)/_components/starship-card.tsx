"use client";

import { useId, type CSSProperties } from "react";

import { Card, RatingStars } from "@/src/components";
import { cn } from "@/src/components/utils";
import { useStarshipContext } from "@/src/contexts/staship/context";
import type { FavoriteStarship } from "@/src/contexts/staship/types";
import type { Starship } from "@/types/starship";

const ARTWORK_PALETTES = [
  ["rgba(88, 191, 255, 0.35)", "rgba(255, 104, 113, 0.22)", "#06090d"],
  ["rgba(255, 194, 43, 0.35)", "rgba(88, 191, 255, 0.2)", "#090603"],
  ["rgba(255, 104, 113, 0.34)", "rgba(199, 120, 255, 0.18)", "#090508"],
  ["rgba(147, 255, 192, 0.25)", "rgba(88, 191, 255, 0.24)", "#04080a"],
] as const;

const numberFormatter = new Intl.NumberFormat("en-US");

type StarshipCardProps = {
  starship: Starship | FavoriteStarship;
  showNotes?: boolean;
};

function hashValue(value: string) {
  return value.split("").reduce((total, character) => {
    return total + character.charCodeAt(0);
  }, 0);
}

function getArtworkStyle(starship: Starship): CSSProperties {
  const palette =
    ARTWORK_PALETTES[hashValue(starship.name) % ARTWORK_PALETTES.length];

  return {
    backgroundImage: `radial-gradient(circle at 24% 24%, ${palette[0]}, transparent 34%), radial-gradient(circle at 74% 18%, ${palette[1]}, transparent 28%), linear-gradient(160deg, ${palette[2]} 0%, #101419 48%, #040608 100%)`,
  };
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getRatingValue(starship: Starship) {
  const hyperdriveRating = Number(starship.hyperdrive_rating);

  if (Number.isFinite(hyperdriveRating) && hyperdriveRating > 0) {
    return Math.max(1, Math.min(5, Math.round(hyperdriveRating)));
  }

  return Math.max(1, Math.min(5, starship.films.length || 3));
}

function formatPassengers(value: string) {
  if (value === "n/a" || value === "unknown") {
    return "Unknown";
  }

  const normalizedValue = value.replaceAll(",", "").trim();

  if (/^\d+(\.\d+)?$/.test(normalizedValue)) {
    return numberFormatter.format(Number(normalizedValue));
  }

  return value;
}

function HeartIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M12 20.5 4.55 12.96a4.72 4.72 0 0 1 0-6.69 4.7 4.7 0 0 1 6.65 0L12 7.08l.8-.8a4.7 4.7 0 0 1 6.65 0 4.72 4.72 0 0 1 0 6.69L12 20.5Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarshipCard({
  showNotes = false,
  starship,
}: StarshipCardProps) {
  const titleId = useId();
  const notesId = useId();
  const notesLabelId = `${notesId}-label`;
  const {
    addFavorite,
    favorites,
    isFavorite,
    removeFavorite,
    updateFavoriteNotes,
  } = useStarshipContext();
  const favorite = favorites.find((item) => item.name === starship.name);
  const favoriteActive = isFavorite(starship.name);

  return (
    <Card padding="md" className="h-full overflow-hidden">
      <article aria-labelledby={titleId} className="flex h-full flex-col">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <div className="order-2 min-w-0 flex-1 md:order-1">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 min-h-19">
                <h2
                  id={titleId}
                  className="line-clamp-2 text-2xl font-bold leading-tight text-foreground"
                >
                  {starship.name}
                </h2>
                <p className="mt-1 truncate text-sm text-muted sm:text-base">
                  {starship.manufacturer}
                </p>
              </div>
            </div>

            <RatingStars value={getRatingValue(starship)} className="mt-4" />

            <div className="mt-4 space-y-1 text-sm text-foreground sm:text-base">
              <p>Passengers: {formatPassengers(starship.passengers)}</p>
            </div>
          </div>

          <div className="order-1 md:order-1 md:w-50 md:shrink-0">
            <div
              className="relative aspect-16/10 overflow-hidden rounded-[10px] border border-white/8"
              style={getArtworkStyle(starship)}
            >
              <button
                type="button"
                onClick={() => {
                  if (favoriteActive) {
                    removeFavorite(starship.name);
                    return;
                  }

                  addFavorite(starship);
                }}
                className={cn(
                  "absolute right-3 top-3 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  favoriteActive
                    ? "border-accent bg-accent text-background"
                    : "border-border-subtle bg-surface/80 text-accent hover:border-accent",
                )}
                aria-label={
                  favoriteActive
                    ? `Remove ${starship.name} from favorites`
                    : `Add ${starship.name} to favorites`
                }
                aria-pressed={favoriteActive}
              >
                <HeartIcon active={favoriteActive} />
              </button>
            </div>
          </div>
        </div>

        {showNotes ? (
          <div className="mt-5">
            <textarea
              id={notesId}
              value={favorite?.notes ?? ""}
              onChange={(event) => {
                updateFavoriteNotes(starship.name, event.target.value);
              }}
              rows={4}
              placeholder="I love the design on this one!"
              aria-labelledby={`${titleId} ${notesLabelId}`}
              className="w-full resize-y rounded-(--theme-radius-card) border border-border-subtle bg-surface px-4 py-3 text-base text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/70 focus:ring-offset-2 focus:ring-offset-background"
            />
          </div>
        ) : null}
      </article>
    </Card>
  );
}
