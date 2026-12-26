import { act, renderHook, waitFor } from "@testing-library/react";
import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import axios from "axios";
import type { PropsWithChildren } from "react";

import type { Starship, StarshipsResponse } from "@/types/starship";

import type { FavoriteStarship } from "../types";

const mockUsePathname = jest.fn();
const mockUseSearchParams = jest.fn();
let useStarshipContext!: typeof import("./consumer").useStarshipContext;
let StarshipProvider!: typeof import("./provider").StarshipProvider;

jest.mock("next/navigation", () => ({
  ...(jest.requireActual("next/navigation") as Record<string, unknown>),
  usePathname: () => mockUsePathname(),
  useSearchParams: () => mockUseSearchParams(),
}));

const getSpy = jest.spyOn(axios, "get");
const isAxiosErrorSpy = jest.spyOn(axios, "isAxiosError");

const FAVORITES_STORAGE_KEY = "starship-trio:favorites";

function createStarship(overrides: Partial<Starship> = {}): Starship {
  return {
    name: "Millennium Falcon",
    model: "YT-1300 light freighter",
    manufacturer: "Corellian Engineering Corporation",
    cost_in_credits: "100000",
    length: "34.37",
    max_atmosphering_speed: "1050",
    crew: "4",
    passengers: "6",
    cargo_capacity: "100000",
    consumables: "2 months",
    hyperdrive_rating: "0.5",
    MGLT: "75",
    starship_class: "Light freighter",
    pilots: [],
    films: ["A New Hope"],
    created: "2014-12-10T16:59:45.094000Z",
    edited: "2014-12-20T21:23:49.880000Z",
    url: "https://swapi.dev/api/starships/10/",
    ...overrides,
  };
}

function createResponse(results: Starship[]): StarshipsResponse {
  return {
    count: results.length,
    next: null,
    previous: null,
    results,
  };
}

function wrapper({ children }: PropsWithChildren) {
  return <StarshipProvider>{children}</StarshipProvider>;
}

describe("StarshipProvider", () => {
  beforeAll(async () => {
    ({ useStarshipContext } = await import("./consumer"));
    ({ StarshipProvider } = await import("./provider"));
  });

  beforeEach(() => {
    getSpy.mockReset();
    isAxiosErrorSpy.mockReset();
    isAxiosErrorSpy.mockReturnValue(false);
    mockUsePathname.mockReset();
    mockUsePathname.mockReturnValue("/starships");
    mockUseSearchParams.mockReset();
    mockUseSearchParams.mockReturnValue(new URLSearchParams("page=1"));
    window.localStorage.clear();
  });

  it("loads stored favorites on mount and fetches the first starship page", async () => {
    const storedFavorite: FavoriteStarship = {
      ...createStarship({
        name: "Ghost",
        url: "https://swapi.dev/api/starships/77/",
      }),
      notes: "Fast and reliable",
    };

    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([storedFavorite]),
    );

    getSpy.mockResolvedValue({
      data: createResponse([createStarship()]),
    });

    const { result } = renderHook(() => useStarshipContext(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(getSpy).toHaveBeenCalledWith(
      "https://swapi.dev/api/starships/?page=1",
    );
    expect(result.current.starships).toHaveLength(1);
    expect(result.current.favorites).toEqual([storedFavorite]);
    expect(result.current.isFavorite("Ghost")).toBe(true);
  });

  it("manages favorites pagination, notes, and favorite search state", async () => {
    const favorites = [
      createStarship({
        name: "Ghost",
        url: "https://swapi.dev/api/starships/77/",
      }),
      createStarship({
        name: "Phantom",
        url: "https://swapi.dev/api/starships/78/",
      }),
      createStarship({
        name: "Outrider",
        url: "https://swapi.dev/api/starships/79/",
      }),
      createStarship({
        name: "Raven's Claw",
        url: "https://swapi.dev/api/starships/80/",
      }),
      createStarship({
        name: "Ebon Hawk",
        url: "https://swapi.dev/api/starships/81/",
      }),
    ];

    getSpy.mockResolvedValue({
      data: createResponse([createStarship()]),
    });

    const { result } = renderHook(() => useStarshipContext(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      for (const favorite of favorites) {
        result.current.addFavorite(favorite);
      }
    });

    expect(result.current.favorites).toHaveLength(5);
    expect(result.current.favoriteTotalPages).toBe(2);
    expect(result.current.visibleFavorites.map(({ name }) => name)).toEqual([
      "Ghost",
      "Phantom",
      "Outrider",
      "Raven's Claw",
    ]);

    act(() => {
      result.current.goToNextFavoritePage();
    });

    expect(result.current.favoriteCurrentPage).toBe(2);
    expect(result.current.visibleFavorites.map(({ name }) => name)).toEqual([
      "Ebon Hawk",
    ]);

    act(() => {
      result.current.updateFavoriteNotes("Ebon Hawk", "Republic favorite");
      result.current.searchFavorites("  republic  ");
    });

    expect(result.current.favoriteCurrentPage).toBe(1);
    expect(result.current.favoriteSearchTerm).toBe("republic");
    expect(result.current.filteredFavorites.map(({ name }) => name)).toEqual([
      "Ebon Hawk",
    ]);

    const storedFavorites = JSON.parse(
      window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]",
    ) as FavoriteStarship[];

    expect(
      storedFavorites.find(({ name }) => name === "Ebon Hawk")?.notes,
    ).toBe("Republic favorite");
  });

  it("uses an English fallback message when loading starships fails with a non-Axios error", async () => {
    getSpy.mockRejectedValue(new Error("boom"));

    const { result } = renderHook(() => useStarshipContext(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("We could not load the starships.");
  });
});
