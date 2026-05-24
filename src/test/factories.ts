import type {
  FavoriteLookup,
  FavoriteStarship,
  StarshipContextValue,
} from "@/src/contexts/staship/types";
import type { Starship } from "@/types/starship";

async function asyncNoop() {}

function syncNoop() {}

export function createStarship(overrides: Partial<Starship> = {}): Starship {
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

export function createFavoriteStarship(
  overrides: Partial<FavoriteStarship> = {},
): FavoriteStarship {
  return {
    ...createStarship(overrides),
    notes: "",
    ...overrides,
  };
}

export function createStarshipContextValue(
  overrides: Partial<StarshipContextValue> = {},
): StarshipContextValue {
  const {
    favorites: _favorites,
    filteredFavorites: _filteredFavorites,
    visibleFavorites: _visibleFavorites,
    favoriteLookup: _favoriteLookup,
    ...restOverrides
  } = overrides;
  const favorites = overrides.favorites ?? [];
  const filteredFavorites = overrides.filteredFavorites ?? favorites;
  const visibleFavorites = overrides.visibleFavorites ?? filteredFavorites;
  const favoriteLookup =
    overrides.favoriteLookup ??
    favorites.reduce<FavoriteLookup>((lookup, favorite) => {
      lookup[favorite.name] = true;
      return lookup;
    }, {});

  return {
    initialize: asyncNoop,
    fetchPage: asyncNoop,
    goToNextPage: asyncNoop,
    goToPreviousPage: asyncNoop,
    goToFavoritePage: syncNoop,
    goToNextFavoritePage: syncNoop,
    goToPreviousFavoritePage: syncNoop,
    searchStarships: asyncNoop,
    clearSearch: asyncNoop,
    searchFavorites: syncNoop,
    clearFavoriteSearch: syncNoop,
    addFavorite: syncNoop,
    removeFavorite: syncNoop,
    updateFavoriteNotes: syncNoop,
    isFavorite: (starshipName: string) => Boolean(favoriteLookup[starshipName]),
    loading: false,
    starships: [],
    favoriteCurrentPage: 1,
    favoriteTotalPages: 1,
    favoriteSearchTerm: "",
    count: 0,
    nextPageUrl: null,
    previousPageUrl: null,
    currentPage: 1,
    searchTerm: "",
    error: null,
    ...restOverrides,
    favorites,
    filteredFavorites,
    visibleFavorites,
    favoriteLookup,
  };
}
