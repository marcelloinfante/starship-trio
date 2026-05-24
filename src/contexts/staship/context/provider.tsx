"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import { usePathname, useSearchParams } from "next/navigation";

import type { Starship, StarshipsResponse } from "@/types/starship";

import { StarshipContext } from "./context";
import type {
  FavoriteLookup,
  FavoriteStarship,
  StarshipContextValue,
} from "../types";

const STARSHIPS_ENDPOINT = "/api/starships";
const URL_BASE = "http://starship-trio.local";
const FAVORITES_STORAGE_KEY = "starship-trio:favorites";
const FAVORITE_LOOKUP_STORAGE_KEY = "starship-trio:favorite-lookup";
const FAVORITES_PER_PAGE = 4;

function normalizeSearchTerm(value: string) {
  return value.trim();
}

function parseStarshipsUrl(url: string) {
  return new URL(url, URL_BASE);
}

function buildStarshipsUrl(page: number, searchTerm: string) {
  const url = parseStarshipsUrl(STARSHIPS_ENDPOINT);

  url.searchParams.set("page", String(page));

  if (searchTerm) {
    url.searchParams.set("search", searchTerm);
  }

  return `${url.pathname}${url.search}`;
}

function matchesFavoriteSearch(favorite: FavoriteStarship, searchTerm: string) {
  const normalizedSearchTerm = searchTerm.toLowerCase();

  if (!normalizedSearchTerm) {
    return true;
  }

  return [
    favorite.name,
    favorite.model,
    favorite.manufacturer,
    favorite.notes,
  ].some((value) => value.toLowerCase().includes(normalizedSearchTerm));
}

function clampPage(page: number, totalPages: number) {
  return Math.min(Math.max(page, 1), Math.max(totalPages, 1));
}

function getPageFromUrl(url: string | null) {
  if (!url) {
    return null;
  }

  try {
    const parsedUrl = parseStarshipsUrl(url);
    const page = Number(parsedUrl.searchParams.get("page"));

    return Number.isFinite(page) && page > 0 ? page : 1;
  } catch {
    return 1;
  }
}

function getSearchFromUrl(url: string) {
  try {
    return parseStarshipsUrl(url).searchParams.get("search")?.trim() ?? "";
  } catch {
    return "";
  }
}

function getPageFromSearchParams(searchParams: URLSearchParams | null) {
  const page = Number(searchParams?.get("page"));

  return Number.isFinite(page) && page > 0 ? page : 1;
}

function getSearchFromSearchParams(searchParams: URLSearchParams | null) {
  return normalizeSearchTerm(searchParams?.get("search") ?? "");
}

function createFavoriteLookup(favorites: FavoriteStarship[]) {
  return favorites.reduce<FavoriteLookup>((lookup, favorite) => {
    lookup[favorite.name] = true;
    return lookup;
  }, {});
}

function isStoredFavorite(value: unknown): value is FavoriteStarship {
  return (
    Boolean(value) &&
    typeof value === "object" &&
    typeof (value as FavoriteStarship).name === "string"
  );
}

function syncFavoritesStorage(
  favorites: FavoriteStarship[],
  favoriteLookup: FavoriteLookup,
) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  window.localStorage.setItem(
    FAVORITE_LOOKUP_STORAGE_KEY,
    JSON.stringify(favoriteLookup),
  );
}

function loadFavoritesFromStorage() {
  if (typeof window === "undefined") {
    return {
      favorites: [] as FavoriteStarship[],
      favoriteLookup: {} as FavoriteLookup,
    };
  }

  try {
    const rawFavorites = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsedFavorites = rawFavorites ? JSON.parse(rawFavorites) : [];
    const favorites = Array.isArray(parsedFavorites)
      ? parsedFavorites.filter(isStoredFavorite).map((favorite) => ({
          ...favorite,
          notes: typeof favorite.notes === "string" ? favorite.notes : "",
        }))
      : [];

    return {
      favorites,
      favoriteLookup: createFavoriteLookup(favorites),
    };
  } catch {
    return {
      favorites: [] as FavoriteStarship[],
      favoriteLookup: {} as FavoriteLookup,
    };
  }
}

type Props = {
  children: ReactNode;
};

export function StarshipProvider({ children }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [starships, setStarships] = useState<Starship[]>([]);
  const [favorites, setFavorites] = useState<FavoriteStarship[]>([]);
  const [favoriteLookup, setFavoriteLookup] = useState<FavoriteLookup>({});
  const [favoriteSearchTerm, setFavoriteSearchTerm] = useState("");
  const [favoritePage, setFavoritePage] = useState(1);
  const [count, setCount] = useState(0);
  const [nextPageUrl, setNextPageUrl] = useState<string | null>(null);
  const [previousPageUrl, setPreviousPageUrl] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const hasInitialized = useRef(false);
  const requestedCatalogKey = useRef<string | null>(null);

  const filteredFavorites = useMemo(
    () =>
      favorites.filter((favorite) =>
        matchesFavoriteSearch(favorite, favoriteSearchTerm),
      ),
    [favoriteSearchTerm, favorites],
  );

  const favoriteTotalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredFavorites.length / FAVORITES_PER_PAGE)),
    [filteredFavorites.length],
  );

  const favoriteCurrentPage = useMemo(
    () => clampPage(favoritePage, favoriteTotalPages),
    [favoritePage, favoriteTotalPages],
  );

  const visibleFavorites = useMemo(() => {
    const startIndex = (favoriteCurrentPage - 1) * FAVORITES_PER_PAGE;

    return filteredFavorites.slice(startIndex, startIndex + FAVORITES_PER_PAGE);
  }, [favoriteCurrentPage, filteredFavorites]);

  const persistFavorites = useCallback(
    (updater: (currentFavorites: FavoriteStarship[]) => FavoriteStarship[]) => {
      setFavorites((currentFavorites) => {
        const nextFavorites = updater(currentFavorites);
        const nextLookup = createFavoriteLookup(nextFavorites);

        setFavoriteLookup(nextLookup);
        syncFavoritesStorage(nextFavorites, nextLookup);

        return nextFavorites;
      });
    },
    [],
  );

  const fetchByUrl = useCallback(async (url: string) => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get<StarshipsResponse>(url);

      setStarships(data.results);
      setCount(data.count);
      setNextPageUrl(data.next);
      setPreviousPageUrl(data.previous);
      setCurrentPage(getPageFromUrl(url) ?? 1);
      setSearchTerm(getSearchFromUrl(url));

      return data;
    } catch (caughtError) {
      const message = axios.isAxiosError(caughtError)
        ? caughtError.message
        : "We could not load the starships.";

      setError(message);
      throw caughtError;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPage = useCallback(
    async (page: number) => {
      const normalizedPage = page > 0 ? page : 1;
      await fetchByUrl(buildStarshipsUrl(normalizedPage, searchTerm));
    },
    [fetchByUrl, searchTerm],
  );

  const initialize = useCallback(async () => {
    const storedState = loadFavoritesFromStorage();

    setFavorites(storedState.favorites);
    setFavoriteLookup(storedState.favoriteLookup);
  }, []);

  const goToNextPage = useCallback(async () => {
    if (!nextPageUrl) {
      return;
    }

    await fetchByUrl(nextPageUrl);
  }, [fetchByUrl, nextPageUrl]);

  const goToPreviousPage = useCallback(async () => {
    if (!previousPageUrl) {
      return;
    }

    await fetchByUrl(previousPageUrl);
  }, [fetchByUrl, previousPageUrl]);

  const searchStarships = useCallback(
    async (query: string) => {
      await fetchByUrl(buildStarshipsUrl(1, normalizeSearchTerm(query)));
    },
    [fetchByUrl],
  );

  const clearSearch = useCallback(async () => {
    await fetchByUrl(buildStarshipsUrl(1, ""));
  }, [fetchByUrl]);

  const searchFavorites = useCallback((query: string) => {
    setFavoriteSearchTerm(normalizeSearchTerm(query));
    setFavoritePage(1);
  }, []);

  const clearFavoriteSearch = useCallback(() => {
    setFavoriteSearchTerm("");
    setFavoritePage(1);
  }, []);

  const goToFavoritePage = useCallback(
    (page: number) => {
      setFavoritePage(clampPage(page, favoriteTotalPages));
    },
    [favoriteTotalPages],
  );

  const goToNextFavoritePage = useCallback(() => {
    setFavoritePage((currentFavoritePage) =>
      clampPage(currentFavoritePage + 1, favoriteTotalPages),
    );
  }, [favoriteTotalPages]);

  const goToPreviousFavoritePage = useCallback(() => {
    setFavoritePage((currentFavoritePage) =>
      clampPage(currentFavoritePage - 1, favoriteTotalPages),
    );
  }, [favoriteTotalPages]);

  const addFavorite = useCallback(
    (starship: Starship) => {
      persistFavorites((currentFavorites) => {
        if (
          currentFavorites.some((favorite) => favorite.name === starship.name)
        ) {
          return currentFavorites;
        }

        return [...currentFavorites, { ...starship, notes: "" }];
      });
    },
    [persistFavorites],
  );

  const removeFavorite = useCallback(
    (starshipName: string) => {
      persistFavorites((currentFavorites) =>
        currentFavorites.filter((favorite) => favorite.name !== starshipName),
      );
    },
    [persistFavorites],
  );

  const updateFavoriteNotes = useCallback(
    (starshipName: string, notes: string) => {
      persistFavorites((currentFavorites) =>
        currentFavorites.map((favorite) =>
          favorite.name === starshipName ? { ...favorite, notes } : favorite,
        ),
      );
    },
    [persistFavorites],
  );

  const isFavorite = useCallback(
    (starshipName: string) => Boolean(favoriteLookup[starshipName]),
    [favoriteLookup],
  );

  useEffect(() => {
    if (hasInitialized.current) {
      return;
    }

    hasInitialized.current = true;
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (pathname !== "/starships") {
      requestedCatalogKey.current = null;
      setLoading(false);
      return;
    }

    const nextPage = getPageFromSearchParams(searchParams);
    const nextSearch = getSearchFromSearchParams(searchParams);
    const nextRequestKey = `${nextPage}:${nextSearch}`;

    if (requestedCatalogKey.current === nextRequestKey) {
      return;
    }

    requestedCatalogKey.current = nextRequestKey;
    void fetchByUrl(buildStarshipsUrl(nextPage, nextSearch)).catch(
      () => undefined,
    );
  }, [fetchByUrl, pathname, searchParams]);

  const value = useMemo<StarshipContextValue>(
    () => ({
      initialize,
      fetchPage,
      goToNextPage,
      goToPreviousPage,
      goToFavoritePage,
      goToNextFavoritePage,
      goToPreviousFavoritePage,
      searchStarships,
      clearSearch,
      searchFavorites,
      clearFavoriteSearch,
      addFavorite,
      removeFavorite,
      updateFavoriteNotes,
      isFavorite,
      loading,
      starships,
      favorites,
      filteredFavorites,
      visibleFavorites,
      favoriteLookup,
      favoriteCurrentPage,
      favoriteTotalPages,
      favoriteSearchTerm,
      count,
      nextPageUrl,
      previousPageUrl,
      currentPage,
      searchTerm,
      error,
    }),
    [
      initialize,
      fetchPage,
      goToNextPage,
      goToPreviousPage,
      goToFavoritePage,
      goToNextFavoritePage,
      goToPreviousFavoritePage,
      searchStarships,
      clearSearch,
      searchFavorites,
      clearFavoriteSearch,
      addFavorite,
      removeFavorite,
      updateFavoriteNotes,
      isFavorite,
      loading,
      starships,
      favorites,
      filteredFavorites,
      visibleFavorites,
      favoriteLookup,
      favoriteCurrentPage,
      favoriteTotalPages,
      favoriteSearchTerm,
      count,
      nextPageUrl,
      previousPageUrl,
      currentPage,
      searchTerm,
      error,
    ],
  );

  return (
    <StarshipContext.Provider value={value}>
      {children}
    </StarshipContext.Provider>
  );
}
