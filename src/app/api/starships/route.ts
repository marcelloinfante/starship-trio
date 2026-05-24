import { Agent } from "node:https";

import axios from "axios";

import type { StarshipsResponse } from "@/types/starship";

const SWAPI_STARSHIPS_ENDPOINT = "https://swapi.dev/api/starships/";
const LOCAL_STARSHIPS_ENDPOINT = "/api/starships";
const URL_BASE = "http://starship-trio.local";
const httpsAgent = new Agent({ rejectUnauthorized: false });

export const runtime = "nodejs";

function buildSwapiUrl(searchParams: URLSearchParams) {
  const url = new URL(SWAPI_STARSHIPS_ENDPOINT);
  const page = searchParams.get("page");
  const search = searchParams.get("search")?.trim();

  if (page) {
    url.searchParams.set("page", page);
  }

  if (search) {
    url.searchParams.set("search", search);
  }

  return url.toString();
}

function normalizePaginationUrl(url: string | null) {
  if (!url) {
    return null;
  }

  try {
    const upstreamUrl = new URL(url, URL_BASE);
    const proxyUrl = new URL(LOCAL_STARSHIPS_ENDPOINT, URL_BASE);
    const page = upstreamUrl.searchParams.get("page");
    const search = upstreamUrl.searchParams.get("search")?.trim();

    if (page) {
      proxyUrl.searchParams.set("page", page);
    }

    if (search) {
      proxyUrl.searchParams.set("search", search);
    }

    return `${proxyUrl.pathname}${proxyUrl.search}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);

  try {
    const { data } = await axios.get<StarshipsResponse>(
      buildSwapiUrl(requestUrl.searchParams),
      {
        httpsAgent,
        headers: {
          accept: "application/json",
        },
      },
    );

    return Response.json({
      ...data,
      next: normalizePaginationUrl(data.next),
      previous: normalizePaginationUrl(data.previous),
    });
  } catch (caughtError) {
    if (axios.isAxiosError(caughtError) && caughtError.response) {
      return Response.json(
        {
          message: "SWAPI could not return starships.",
        },
        {
          status: caughtError.response.status,
        },
      );
    }

    return Response.json(
      {
        message: "We could not load the starships from SWAPI.",
      },
      {
        status: 502,
      },
    );
  }
}
