import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";

import { StarshipContext } from "@/src/contexts/staship/context/context";
import {
  createStarship,
  createStarshipContextValue,
} from "@/src/test/factories";

import { StarshipsPageView } from "./starships-page-view";

describe("StarshipsPageView", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows loading placeholders while the initial catalog request is pending", () => {
    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({ loading: true })}
      >
        <StarshipsPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByLabelText("Starships")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByText("Loading starships.")).toBeInTheDocument();
  });

  it("shows an error state when the catalog fails to load", () => {
    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({ error: "Network down" })}
      >
        <StarshipsPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "We could not load the starship catalog right now.",
    );
  });

  it("shows an empty state when a search returns no starships", () => {
    render(
      <StarshipContext.Provider value={createStarshipContextValue()}>
        <StarshipsPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "No starships match the current search.",
    );
  });

  it("renders starship cards when starships are available", () => {
    render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          starships: [
            createStarship({ name: "Ghost" }),
            createStarship({ name: "Ebon Hawk" }),
          ],
        })}
      >
        <StarshipsPageView />
      </StarshipContext.Provider>,
    );

    expect(screen.getByRole("list")).toHaveAttribute("id", "starships-list");
    expect(screen.getByRole("heading", { name: "Ghost" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Ebon Hawk" }),
    ).toBeInTheDocument();
  });

  it("clears the catalog search when the view unmounts", () => {
    const clearSearch = jest.fn();
    const { unmount } = render(
      <StarshipContext.Provider
        value={createStarshipContextValue({
          clearSearch,
          starships: [createStarship({ name: "Ghost" })],
        })}
      >
        <StarshipsPageView />
      </StarshipContext.Provider>,
    );

    unmount();

    expect(clearSearch).toHaveBeenCalledTimes(1);
  });
});
