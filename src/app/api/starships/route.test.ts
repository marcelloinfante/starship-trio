/** @jest-environment node */

import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import axios from "axios";
import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";

import type { StarshipsResponse } from "@/types/starship";

import { GET } from "./route";

const getSpy = jest.spyOn(axios, "get");

function createAxiosResponse<T>(data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config: {
      headers: {},
    } as InternalAxiosRequestConfig,
  };
}

describe("GET /api/starships", () => {
  beforeEach(() => {
    getSpy.mockReset();
  });

  afterAll(() => {
    getSpy.mockRestore();
  });

  it("forwards the catalog query to SWAPI and normalizes pagination URLs", async () => {
    const payload: StarshipsResponse = {
      count: 2,
      next: "https://swapi.dev/api/starships/?page=3&search=falcon",
      previous: "https://swapi.dev/api/starships/?page=1&search=falcon",
      results: [],
    };

    getSpy.mockResolvedValue(createAxiosResponse(payload));

    const response = await GET(
      new Request("http://localhost:3000/api/starships?page=2&search=falcon"),
    );
    const data = (await response.json()) as StarshipsResponse;

    expect(getSpy).toHaveBeenCalledWith(
      "https://swapi.dev/api/starships/?page=2&search=falcon",
      expect.objectContaining({
        headers: expect.objectContaining({
          accept: "application/json",
        }),
        httpsAgent: expect.objectContaining({
          options: expect.objectContaining({
            rejectUnauthorized: false,
          }),
        }),
      }),
    );
    expect(data.next).toBe("/api/starships?page=3&search=falcon");
    expect(data.previous).toBe("/api/starships?page=1&search=falcon");
  });

  it("returns a 502 when SWAPI is unreachable", async () => {
    getSpy.mockRejectedValue(new Error("network down"));

    const response = await GET(
      new Request("http://localhost:3000/api/starships?page=1"),
    );

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      message: "We could not load the starships from SWAPI.",
    });
  });
});
