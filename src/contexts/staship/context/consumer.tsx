"use client";

import { useContext } from "react";

import { StarshipContext } from "./context";

export function useStarshipContext() {
  const context = useContext(StarshipContext);

  if (!context) {
    throw new Error(
      "useStarshipContext must be used within a StarshipProvider",
    );
  }

  return context;
}
