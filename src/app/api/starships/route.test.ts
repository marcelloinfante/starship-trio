/** @jest-environment node */

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";

import type { StarshipsResponse } from "@/types/starship";

import { GET } from "./route";

const originalFetch = globalThis.fetch;
const fetchMock = jest.fn<typeof fetch>();

describe("GET /api/starships", () => {
  beforeAll(() => {
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      value: fetchMock,
      writable: true,
    });
  });

  beforeEach(() => {
    fetchMock.mockReset();
  });

  afterAll(() => {
    if (originalFetch) {
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        value: originalFetch,
        writable: true,
      });
      return;
    }

    Reflect.deleteProperty(globalThis, "fetch");
  });

  it("forwards the catalog query to SWAPI and normalizes pagination URLs", async () => {
    const payload: StarshipsResponse = {
      count: 2,
      next: "https://swapi.dev/api/starships/?page=3&search=falcon",
      previous: "https://swapi.dev/api/starships/?page=1&search=falcon",
      results: [],
    };

    fetchMock.mockResolvedValue(Response.json(payload));

    const response = await GET(
      new Request("http://localhost:3000/api/starships?page=2&search=falcon"),
    );
    const data = (await response.json()) as StarshipsResponse;

    expect(fetchMock).toHaveBeenCalledWith(
      "https://swapi.dev/api/starships/?page=2&search=falcon",
      expect.objectContaining({
        cache: "no-store",
        headers: expect.objectContaining({
          accept: "application/json",
        }),
      }),
    );
    expect(data.next).toBe("/api/starships?page=3&search=falcon");
    expect(data.previous).toBe("/api/starships?page=1&search=falcon");
  });

  it("returns a 502 when SWAPI is unreachable", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));

    const response = await GET(
      new Request("http://localhost:3000/api/starships?page=1"),
    );

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      message: "We could not load the starships from SWAPI.",
    });
  });
});
