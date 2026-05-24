"use client";

import { Icon } from "@iconify/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useStarshipContext } from "@/src/contexts/staship/context";

import { cn } from "@/src/components/utils";
import { Pagination, SearchBar } from "@/src/components";

const STARSHIPS_PER_PAGE = 10;

type StarshipSharedLayoutProps = {
  children: ReactNode;
};

function buildStarshipsHref(page: number, searchTerm: string) {
  const params = new URLSearchParams();

  params.set("page", String(page));

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  return `/starships?${params.toString()}`;
}

function BackIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M15 6 9 12l6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RocketIcon() {
  return (
    <Icon icon="mdi:rocket-outline" aria-hidden="true" className="size-5" />
  );
}

function FavoritesIcon() {
  return (
    <Icon
      icon="mdi:folder-heart-outline"
      aria-hidden="true"
      className="size-5"
    />
  );
}

function LogoMark() {
  return (
    <span className="inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] border border-white/8 bg-surface shadow-[0_16px_36px_rgba(0,0,0,0.35)]">
      <Image
        src="/favicon.ico"
        alt=""
        aria-hidden="true"
        width={44}
        height={44}
        priority
        unoptimized
        className="h-full w-full object-cover"
      />
    </span>
  );
}

function NavLink({
  active,
  children,
  href,
  mobile = false,
}: {
  active: boolean;
  children: ReactNode;
  href: string;
  mobile?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        mobile
          ? "inline-flex min-w-24 cursor-pointer flex-col items-center gap-1 rounded-(--theme-radius-card) px-3 py-2 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          : "inline-flex cursor-pointer items-center gap-2 rounded-(--theme-radius-pill) border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        active
          ? "border-accent text-accent"
          : "border-border-subtle text-muted hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

function RouteSearchField({
  initialQuery,
  isFavoritesRoute,
  onSearchChange,
  resultsId,
}: {
  initialQuery: string;
  isFavoritesRoute: boolean;
  onSearchChange?: (query: string) => void;
  resultsId: string;
}) {
  const { clearFavoriteSearch, searchFavorites } = useStarshipContext();
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const nextQuery = query.trim();

      if (nextQuery === initialQuery) {
        return;
      }

      if (isFavoritesRoute) {
        if (!nextQuery) {
          clearFavoriteSearch();
          return;
        }

        searchFavorites(nextQuery);
        return;
      }

      onSearchChange?.(nextQuery);
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    clearFavoriteSearch,
    initialQuery,
    isFavoritesRoute,
    onSearchChange,
    query,
    searchFavorites,
  ]);

  return (
    <SearchBar
      aria-label={isFavoritesRoute ? "Search favorites" : "Search starships"}
      aria-controls={resultsId}
      placeholder="Search"
      value={query}
      onChange={(event) => {
        setQuery(event.target.value);
      }}
    />
  );
}

export function StarshipSharedLayout({ children }: StarshipSharedLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isFavoritesRoute = pathname === "/favorites";
  const isStarshipsRoute = pathname === "/starships";
  const {
    count,
    currentPage,
    error,
    favorites,
    favoriteCurrentPage,
    filteredFavorites,
    favoriteSearchTerm,
    favoriteTotalPages,
    goToFavoritePage,
    goToNextFavoritePage,
    goToPreviousFavoritePage,
    loading,
    searchTerm,
    starships,
    visibleFavorites,
  } = useStarshipContext();

  const navigateToStarshipsPage = useCallback(
    (page: number, query: string, mode: "push" | "replace" = "push") => {
      const destination = buildStarshipsHref(page, query);

      if (mode === "replace") {
        router.replace(destination);
        return;
      }

      router.push(destination);
    },
    [router],
  );

  const syncedQuery = isFavoritesRoute ? favoriteSearchTerm : searchTerm;
  const title = isFavoritesRoute ? "Favorites" : "Starship List";
  const showDesktopTopNavigation = !isFavoritesRoute;
  const pageTitleId = isFavoritesRoute ? "favorites-title" : "starships-title";
  const resultsId = isFavoritesRoute ? "favorites-list" : "starships-list";
  const resultsSummary = isFavoritesRoute
    ? favorites.length === 0
      ? "No favorite starships saved yet."
      : filteredFavorites.length === 0
        ? "No favorite starships match the current search."
        : `Showing ${visibleFavorites.length} favorite starships on page ${favoriteCurrentPage} of ${favoriteTotalPages}.`
    : loading
      ? "Loading starships."
      : error
        ? `Failed to load starships. ${error}`
        : count === 0
          ? "No starships match the current search."
          : `Showing ${starships.length} of ${count} starships on page ${currentPage}.`;
  const paginationState = useMemo(() => {
    if (isFavoritesRoute) {
      return {
        currentPage: favoriteCurrentPage,
        totalPages: favoriteTotalPages,
        onNext: goToNextFavoritePage,
        onPrevious: goToPreviousFavoritePage,
        onPageChange: goToFavoritePage,
      };
    }

    return {
      currentPage,
      totalPages: Math.max(1, Math.ceil(count / STARSHIPS_PER_PAGE)),
      onNext: () => {
        navigateToStarshipsPage(currentPage + 1, searchTerm);
      },
      onPrevious: () => {
        navigateToStarshipsPage(currentPage - 1, searchTerm);
      },
      onPageChange: (page: number) => {
        navigateToStarshipsPage(page, searchTerm);
      },
    };
  }, [
    count,
    currentPage,
    goToFavoritePage,
    goToNextFavoritePage,
    goToPreviousFavoritePage,
    isFavoritesRoute,
    navigateToStarshipsPage,
    favoriteCurrentPage,
    favoriteTotalPages,
    searchTerm,
  ]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 pb-24 pt-5 sm:px-8 sm:pb-10 sm:pt-7 lg:px-10">
        <header>
          <nav
            className="flex items-center justify-between gap-4"
            aria-label="Header"
          >
            <Link
              href="/starships"
              aria-label="Go to the starship catalog"
              className="inline-flex items-center gap-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <LogoMark />
            </Link>

            {showDesktopTopNavigation ? (
              <div className="hidden items-center gap-3 sm:flex">
                {isStarshipsRoute ? (
                  <NavLink active={false} href="/favorites">
                    View Favorites
                  </NavLink>
                ) : null}
              </div>
            ) : null}
          </nav>

          <div className="mt-8 flex flex-col gap-6 border-b border-border-subtle/70 pb-6 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-center gap-4">
              {isFavoritesRoute ? (
                <Link
                  href="/starships"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-border-subtle bg-surface text-accent transition hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  aria-label="Back to starship list"
                >
                  <BackIcon />
                </Link>
              ) : null}

              <div>
                <h1
                  id={pageTitleId}
                  className="text-[42px] font-bold tracking-tight text-foreground sm:text-[56px] sm:leading-[1.02]"
                >
                  {title}
                </h1>
              </div>
            </div>

            <div className="w-full max-w-xl lg:pb-2">
              <div
                role="search"
                aria-label={
                  isFavoritesRoute
                    ? "Search favorite starships"
                    : "Search starships"
                }
              >
                <RouteSearchField
                  key={pathname}
                  initialQuery={syncedQuery}
                  isFavoritesRoute={isFavoritesRoute}
                  onSearchChange={(query) => {
                    navigateToStarshipsPage(1, query, "replace");
                  }}
                  resultsId={resultsId}
                />
              </div>
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {resultsSummary}
              </p>
            </div>
          </div>

          {!isFavoritesRoute && error ? (
            <div
              className="mt-5 rounded-(--theme-radius-card) border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent sm:text-base"
              role="alert"
            >
              Failed to load starships: {error}
            </div>
          ) : null}
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 py-8"
          aria-labelledby={pageTitleId}
          aria-busy={!isFavoritesRoute && loading ? true : undefined}
        >
          {children}
        </main>

        <footer className="border-t border-border-subtle/70 pt-6">
          <Pagination
            currentPage={paginationState.currentPage}
            totalPages={paginationState.totalPages}
            onPageChange={paginationState.onPageChange}
            onPrevious={paginationState.onPrevious}
            onNext={paginationState.onNext}
          />
        </footer>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border-subtle bg-black/92 px-4 py-3 backdrop-blur sm:hidden z-50">
        <nav
          className="mx-auto flex max-w-sm items-center justify-between gap-3"
          aria-label="Primary mobile"
        >
          <NavLink active={!isFavoritesRoute} href="/starships" mobile>
            <RocketIcon />
            <span>Starship List</span>
          </NavLink>
          <NavLink active={isFavoritesRoute} href="/favorites" mobile>
            <FavoritesIcon />
            <span>Favorites</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
}
