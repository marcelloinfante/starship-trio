import type { Starship } from "@/types/starship";

export type FavoriteLookup = Record<string, true>;

export type FavoriteStarship = Starship & {
  notes: string;
};

export type StarshipState = {
  loading: boolean;
  starships: Starship[];
  favorites: FavoriteStarship[];
  filteredFavorites: FavoriteStarship[];
  visibleFavorites: FavoriteStarship[];
  favoriteLookup: FavoriteLookup;
  favoriteCurrentPage: number;
  favoriteTotalPages: number;
  favoriteSearchTerm: string;
  count: number;
  nextPageUrl: string | null;
  previousPageUrl: string | null;
  currentPage: number;
  searchTerm: string;
  error: string | null;
};

export type StarshipContextValue = StarshipState & {
  initialize: () => Promise<void>;
  fetchPage: (page: number) => Promise<void>;
  goToNextPage: () => Promise<void>;
  goToPreviousPage: () => Promise<void>;
  goToFavoritePage: (page: number) => void;
  goToNextFavoritePage: () => void;
  goToPreviousFavoritePage: () => void;
  searchStarships: (query: string) => Promise<void>;
  clearSearch: () => Promise<void>;
  searchFavorites: (query: string) => void;
  clearFavoriteSearch: () => void;
  addFavorite: (starship: Starship) => void;
  removeFavorite: (starshipName: string) => void;
  updateFavoriteNotes: (starshipName: string, notes: string) => void;
  isFavorite: (starshipName: string) => boolean;
};
