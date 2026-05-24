import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";

import { StarshipContext } from "@/src/contexts/staship/context/context";
import {
  createFavoriteStarship,
  createStarship,
  createStarshipContextValue,
} from "@/src/test/factories";

import { StarshipCard } from "./starship-card";

describe("StarshipCard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders starship details and adds a favorite when toggled on", () => {
    const starship = createStarship({
      hyperdrive_rating: "4.2",
      passengers: "12,500",
    });
    const addFavorite = jest.fn();

    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          addFavorite,
          isFavorite: () => false,
        })}
      >
        <StarshipCard starship={starship} />
      </StarshipContext.Provider>,
    );

    expect(
      screen.getByRole("heading", { name: starship.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`Passengers: ${starship.passengers}`),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Rating: 4 out of 5" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: `Add ${starship.name} to favorites`,
      }),
    );

    expect(addFavorite).toHaveBeenCalledWith(starship);
  });

  it("removes a favorite and updates notes when notes are enabled", () => {
    const favorite = createFavoriteStarship({
      name: "Ghost",
      notes: "Fast and reliable",
    });
    const removeFavorite = jest.fn();
    const updateFavoriteNotes = jest.fn();

    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          favorites: [favorite],
          isFavorite: () => true,
          removeFavorite,
          updateFavoriteNotes,
        })}
      >
        <StarshipCard starship={favorite} showNotes />
      </StarshipContext.Provider>,
    );

    fireEvent.change(
      screen.getByPlaceholderText("I love the design on this one!"),
      {
        target: { value: "Still a favorite" },
      },
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: `Remove ${favorite.name} from favorites`,
      }),
    );

    expect(updateFavoriteNotes).toHaveBeenCalledWith(
      favorite.name,
      "Still a favorite",
    );
    expect(removeFavorite).toHaveBeenCalledWith(favorite.name);
  });

  it("fills the heart icon only when the starship is already a favorite", () => {
    const inactiveStarship = createStarship({ name: "Nebulon-B" });
    const activeFavorite = createFavoriteStarship({ name: "Ghost" });

    const { rerender } = render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          isFavorite: () => false,
        })}
      >
        <StarshipCard starship={inactiveStarship} />
      </StarshipContext.Provider>,
    );

    expect(
      screen
        .getByRole("button", {
          name: `Add ${inactiveStarship.name} to favorites`,
        })
        .querySelector("svg"),
    ).toHaveAttribute("fill", "none");

    rerender(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          favorites: [activeFavorite],
          isFavorite: () => true,
        })}
      >
        <StarshipCard starship={activeFavorite} />
      </StarshipContext.Provider>,
    );

    expect(
      screen
        .getByRole("button", {
          name: `Remove ${activeFavorite.name} from favorites`,
        })
        .querySelector("svg"),
    ).toHaveAttribute("fill", "currentColor");
  });
});
