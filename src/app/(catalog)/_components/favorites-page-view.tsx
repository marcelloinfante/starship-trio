"use client";

import { useEffect } from "react";

import { Card } from "@/src/components";
import { useStarshipContext } from "@/src/contexts/staship/context";

import { StarshipCard } from "./starship-card";

export function FavoritesPageView() {
  const {
    favorites,
    visibleFavorites,
    filteredFavorites,
    clearFavoriteSearch,
  } = useStarshipContext();

  useEffect(() => {
    return () => {
      clearFavoriteSearch();
    };
  }, []);

  if (favorites.length === 0) {
    return (
      <Card padding="lg" className="text-center text-muted" role="status">
        Save a starship to favorites to start building your shortlist.
      </Card>
    );
  }

  if (filteredFavorites.length === 0) {
    return (
      <Card padding="lg" className="text-center text-muted" role="status">
        No favorites match the current search.
      </Card>
    );
  }

  return (
    <ul id="favorites-list" className="grid gap-4 md:grid-cols-2" role="list">
      {visibleFavorites.map((favorite) => (
        <li key={favorite.name} className="h-full">
          <StarshipCard starship={favorite} showNotes />
        </li>
      ))}
    </ul>
  );
}
