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

const mockUsePathname = jest.fn();
const mockUseRouter = jest.fn();
const routerState = {
  push: jest.fn(),
  replace: jest.fn(),
};

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: MockLinkProps) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

jest.mock("next/navigation", () => ({
  ...jest.requireActual("next/navigation"),
  usePathname: () => mockUsePathname(),
  useRouter: () => mockUseRouter(),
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
  mockUsePathname.mockReturnValue(pathname);
  mockUseRouter.mockReturnValue(routerState);

  return render(
    <StarshipContext.Provider value={value}>
      <StarshipSharedLayout>{children}</StarshipSharedLayout>
    </StarshipContext.Provider>,
  );
}

describe("StarshipSharedLayout", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockUsePathname.mockReset();
    mockUsePathname.mockReturnValue("/starships");
    mockUseRouter.mockReset();
    mockUseRouter.mockReturnValue(routerState);
    routerState.push.mockReset();
    routerState.replace.mockReset();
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

    const { container } = renderLayout({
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
      container.querySelector('[data-icon="mdi:rocket-outline"]'),
    ).not.toBeNull();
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

  it("renders the mobile favorites tab with the folder-heart icon", () => {
    const { container } = renderLayout({
      pathname: "/favorites",
      value: createStarshipContextValue(),
    });

    expect(screen.getByRole("link", { name: "Favorites" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      container.querySelector('[data-icon="mdi:folder-heart-outline"]'),
    ).not.toBeNull();
  });
});
