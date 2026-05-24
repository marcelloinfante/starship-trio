import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";

import { StarshipContext } from "@/src/contexts/staship/context/context";
import {
  createFavoriteStarship,
  createStarshipContextValue,
} from "@/src/test/factories";

import { FavoritesPageView } from "./favorites-page-view";

describe("FavoritesPageView", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows an onboarding state when there are no favorites", () => {
    render(
      <StarshipContext.Provider value={createStarshipContextValue()}>
        <FavoritesPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Save a starship to favorites to start building your shortlist.",
    );
  });

  it("shows an empty search state when favorites do not match the query", () => {
    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          favorites: [createFavoriteStarship({ name: "Ghost" })],
          filteredFavorites: [],
          visibleFavorites: [],
        })}
      >
        <FavoritesPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "No favorites match the current search.",
    );
  });

  it("renders visible favorites with notes enabled", () => {
    const favorites = [
      createFavoriteStarship({ name: "Ghost" }),
      createFavoriteStarship({ name: "Ebon Hawk" }),
    ];

    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          favorites,
          filteredFavorites: favorites,
          visibleFavorites: favorites,
        })}
      >
        <FavoritesPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByRole("list")).toHaveAttribute("id", "favorites-list");
    expect(screen.getByRole("heading", { name: "Ghost" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Ebon Hawk" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByPlaceholderText("I love the design on this one!"),
    ).toHaveLength(2);
  });

  it("clears the favorites search when the view unmounts", () => {
    const clearFavoriteSearch = jest.fn();
    const favorites = [createFavoriteStarship({ name: "Ghost" })];
    const { unmount } = render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          clearFavoriteSearch,
          favorites,
          filteredFavorites: favorites,
          visibleFavorites: favorites,
        })}
      >
        <FavoritesPageView />
      </StarshipContext.Provider>,
    );

    unmount();

    expect(clearFavoriteSearch).toHaveBeenCalledTimes(1);
  });
});
