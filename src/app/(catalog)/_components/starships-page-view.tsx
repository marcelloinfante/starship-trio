"use client";

import { Card } from "@/src/components";
import { useStarshipContext } from "@/src/contexts/staship/context";

import { StarshipCard } from "./starship-card";

function LoadingCard() {
  return (
    <Card padding="md" className="animate-pulse">
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="order-2 flex-1 space-y-3 md:order-1">
          <div className="h-7 w-2/3 rounded bg-surface-raised" />
          <div className="h-4 w-3/4 rounded bg-surface-raised" />
          <div className="h-4 w-24 rounded bg-surface-raised" />
          <div className="h-4 w-40 rounded bg-surface-raised" />
        </div>
        <div className="order-1 aspect-16/10 rounded-[10px] bg-surface-raised md:order-2 md:w-36" />
      </div>
    </Card>
  );
}

export function StarshipsPageView() {
  const { error, loading, starships } = useStarshipContext();

  if (loading && starships.length === 0) {
    return (
      <section aria-label="Starships" aria-busy="true">
        <div role="status" aria-live="polite">
          <span className="sr-only">Loading starships.</span>
          <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <LoadingCard key={index} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!loading && starships.length === 0) {
    if (error) {
      return (
        <Card padding="lg" className="text-center text-muted" role="status">
          We could not load the starship catalog right now.
        </Card>
      );
    }

    return (
      <Card padding="lg" className="text-center text-muted" role="status">
        No starships match the current search.
      </Card>
    );
  }

  return (
    <ul id="starships-list" className="grid gap-4 md:grid-cols-2" role="list">
      {starships.map((starship) => (
        <li key={starship.name} className="h-full">
          <StarshipCard starship={starship} />
        </li>
      ))}
    </ul>
  );
}
