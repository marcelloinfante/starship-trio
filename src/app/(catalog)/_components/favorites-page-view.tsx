"use client";

import { useStarshipContext } from "@/src/contexts/staship/context";

import {
  PageStatusCard,
  StarshipGrid,
  useResetOnUnmount,
} from "./page-view-primitives";
import { StarshipCard } from "./starship-card";

export function FavoritesPageView() {
  const {
    favorites,
    visibleFavorites,
    filteredFavorites,
    clearFavoriteSearch,
  } = useStarshipContext();

  useResetOnUnmount(clearFavoriteSearch);

  if (favorites.length === 0) {
    return (
      <PageStatusCard>
        Save a starship to favorites to start building your shortlist.
      </PageStatusCard>
    );
  }

  if (filteredFavorites.length === 0) {
    return (
      <PageStatusCard>No favorites match the current search.</PageStatusCard>
    );
  }

  return (
    <StarshipGrid
      items={visibleFavorites}
      resultsId="favorites-list"
      renderItem={(favorite) => <StarshipCard starship={favorite} showNotes />}
    />
  );
}
