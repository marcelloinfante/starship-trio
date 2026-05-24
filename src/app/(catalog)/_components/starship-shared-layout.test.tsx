import type { AnchorHTMLAttributes, PropsWithChildren, ReactNode } from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { StarshipContext } from "@/src/contexts/staship/context/context";
import {
  createStarship,
  createStarshipContextValue,
} from "@/src/test/factories";

import { StarshipSharedLayout } from "./starship-shared-layout";

type MockLinkProps = PropsWithChildren<
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>;

const pathnameState = { current: "/starships" };

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: MockLinkProps) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

jest.mock("next/navigation", () => ({
  usePathname: () => pathnameState.current,
}));

function renderLayout({
  children = <div>Page body</div>,
  pathname,
  value,
}: {
  children?: ReactNode;
  pathname: string;
  value: ReturnType<typeof createStarshipContextValue>;
}) {
  pathnameState.current = pathname;

  return render(
    <StarshipContext.Provider value={value}>
      <StarshipSharedLayout>{children}</StarshipSharedLayout>
    </StarshipContext.Provider>,
  );
}

describe("StarshipSharedLayout", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    pathnameState.current = "/starships";
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it("renders the starship route header, search, and pagination controls", async () => {
    const fetchPage = jest.fn().mockResolvedValue(undefined);
    const goToNextPage = jest.fn().mockResolvedValue(undefined);
    const searchStarships = jest.fn().mockResolvedValue(undefined);
    const starships = Array.from({ length: 10 }, (_, index) =>
      createStarship({
        name: `Ship ${index + 1}`,
        url: `https://swapi.dev/api/starships/${index + 1}/`,
      }),
    );

    renderLayout({
      pathname: "/starships",
      value: createStarshipContextValue({
        count: 22,
        currentPage: 2,
        fetchPage,
        goToNextPage,
        searchStarships,
        starships,
      }),
    });

    expect(
      screen.getByRole("heading", { name: "Starship List" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Showing 10 of 22 starships on page 2."),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search starships" }),
      {
        target: { value: "  Falcon  " },
      },
    );

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => expect(searchStarships).toHaveBeenCalledWith("Falcon"));

    fireEvent.click(screen.getByRole("button", { name: "Go to page 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));

    await waitFor(() => expect(fetchPage).toHaveBeenCalledWith(1));
    await waitFor(() => expect(goToNextPage).toHaveBeenCalledTimes(1));
  });

  it("shows the starship error banner on the catalog route", () => {
    renderLayout({
      pathname: "/starships",
      value: createStarshipContextValue({ error: "TLS handshake failed" }),
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to load starships: TLS handshake failed",
    );
  });
});
