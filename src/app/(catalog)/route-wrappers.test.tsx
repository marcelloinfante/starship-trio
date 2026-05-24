import type { PropsWithChildren } from "react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";

import { StarshipContext } from "@/src/contexts/staship/context/context";
import {
  createFavoriteStarship,
  createStarship,
  createStarshipContextValue,
} from "@/src/test/factories";

import CatalogLayout from "./layout";
import HomePage from "./page";
import FavoritesPage from "./favorites/page";
import StarshipsPage from "./starships/page";

const mockUsePathname = jest.fn();

jest.mock("next/navigation", () => ({
  ...jest.requireActual("next/navigation"),
  usePathname: () => mockUsePathname(),
}));

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    children,
    href,
    ...props
  }: PropsWithChildren<{ href: string }>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
describe("catalog route wrappers", () => {
  beforeEach(() => {
    mockUsePathname.mockReset();
  });

  it("redirects the catalog index page to the starship list", () => {
    expect(() => HomePage()).toThrow("NEXT_REDIRECT");
  });

  it("renders the starships and favorites route views", () => {
    const contextValue = createStarshipContextValue({
      favorites: [createFavoriteStarship({ name: "Ghost" })],
      filteredFavorites: [createFavoriteStarship({ name: "Ghost" })],
      starships: [createStarship({ name: "Ebon Hawk" })],
      visibleFavorites: [createFavoriteStarship({ name: "Ghost" })],
    });

    render(
      <StarshipContext.Provider value={contextValue}>
        <StarshipsPage />
        <FavoritesPage />
      </StarshipContext.Provider>,
    );

    expect(screen.getByText("Ebon Hawk")).toBeInTheDocument();
    expect(screen.getByDisplayValue("")).toBeInTheDocument();
  });

  it("wraps route children in the shared catalog layout", () => {
    mockUsePathname.mockReturnValue("/starships");

    render(
      <StarshipContext.Provider value={createStarshipContextValue()}>
        <CatalogLayout>
          <div>Catalog child</div>
        </CatalogLayout>
      </StarshipContext.Provider>,
    );

    expect(screen.getByText("Catalog child")).toBeInTheDocument();
  });
});
