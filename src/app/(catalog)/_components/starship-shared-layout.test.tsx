import type { AnchorHTMLAttributes, PropsWithChildren, ReactNode } from "react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  it,
  jest,
} from "@jest/globals";
import { expect } from "@jest/globals";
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

type MockLinkProps = PropsWithChildren<
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>;

const mockUsePathname = jest.fn();
const mockUseRouter = jest.fn();
const routerState = {
  push: jest.fn(),
  replace: jest.fn(),
};
let StarshipSharedLayout!: typeof import("./starship-shared-layout").StarshipSharedLayout;

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: MockLinkProps) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

jest.mock("next/navigation", () => ({
  ...(jest.requireActual("next/navigation") as Record<string, unknown>),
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
  beforeAll(async () => {
    ({ StarshipSharedLayout } = await import("./starship-shared-layout"));
  });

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
        starships,
      }),
    });

    expect(screen.getByRole("heading", { name: "Starship List" })).toBeTruthy();
    expect(
      screen.getByText("Showing 10 of 22 starships on page 2."),
    ).toBeTruthy();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search starships" }),
      {
        target: { value: "  Falcon  " },
      },
    );

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() =>
      expect(routerState.replace).toHaveBeenCalledWith(
        "/starships?page=1&search=Falcon",
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: "Go to page 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));

    expect(routerState.push).toHaveBeenNthCalledWith(1, "/starships?page=1");
    expect(routerState.push).toHaveBeenNthCalledWith(2, "/starships?page=3");
  });

  it("shows the starship error banner on the catalog route", () => {
    renderLayout({
      pathname: "/starships",
      value: createStarshipContextValue({ error: "TLS handshake failed" }),
    });

    expect(screen.getByRole("alert").textContent).toContain(
      "Failed to load starships: TLS handshake failed",
    );
  });

  it("renders the mobile favorites tab as the active route", () => {
    renderLayout({
      pathname: "/favorites",
      value: createStarshipContextValue(),
    });

    expect(
      screen
        .getByRole("link", { name: "Favorites" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });
});
