"use client";

import { useEffect } from "react";

import { Card } from "@/src/components";
import { useStarshipContext } from "@/src/contexts/staship/context";

import { StarshipsLoadingState } from "./starships-loading-state";
import { StarshipCard } from "./starship-card";

export function StarshipsPageView() {
  const { error, loading, starships, clearSearch } = useStarshipContext();

  useEffect(() => {
    return () => {
      clearSearch();
    };
  }, []);

  if (loading) {
    return <StarshipsLoadingState />;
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
