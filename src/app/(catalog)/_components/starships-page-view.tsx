"use client";

import { useStarshipContext } from "@/src/contexts/staship/context";

import {
  PageStatusCard,
  StarshipGrid,
  useResetOnUnmount,
} from "./page-view-primitives";
import { StarshipsLoadingState } from "./starships-loading-state";
import { StarshipCard } from "./starship-card";

export function StarshipsPageView() {
  const { error, loading, starships, clearSearch } = useStarshipContext();

  useResetOnUnmount(clearSearch);

  if (loading) {
    return <StarshipsLoadingState />;
  }

  if (!loading && starships.length === 0) {
    if (error) {
      return (
        <PageStatusCard>
          We could not load the starship catalog right now.
        </PageStatusCard>
      );
    }

    return (
      <PageStatusCard>No starships match the current search.</PageStatusCard>
    );
  }

  return (
    <StarshipGrid
      items={starships}
      resultsId="starships-list"
      renderItem={(starship) => <StarshipCard starship={starship} />}
    />
  );
}
