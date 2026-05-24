import { describe, expect, it } from "@jest/globals";
import { renderHook } from "@testing-library/react";
import type { PropsWithChildren } from "react";

import { createStarshipContextValue } from "@/src/test/factories";

import { useStarshipContext } from "./consumer";
import { StarshipContext } from "./context";

describe("useStarshipContext", () => {
  it("throws when used outside the provider", () => {
    expect(() => renderHook(() => useStarshipContext())).toThrow(
      "useStarshipContext must be used within a StarshipProvider",
    );
  });

  it("returns the provided context value", () => {
    const contextValue = createStarshipContextValue({ count: 7 });

    function wrapper({ children }: PropsWithChildren) {
      return (
        <StarshipContext.Provider value={contextValue}>
          {children}
        </StarshipContext.Provider>
      );
    }

    const { result } = renderHook(() => useStarshipContext(), { wrapper });

    expect(result.current.count).toBe(7);
  });
});
