import type { StarshipsResponse } from "@/types/starship";

const SWAPI_STARSHIPS_ENDPOINT = "https://swapi.dev/api/starships/";
const LOCAL_STARSHIPS_ENDPOINT = "/api/starships";
const URL_BASE = "http://starship-trio.local";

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
    const response = await fetch(buildSwapiUrl(requestUrl.searchParams), {
      cache: "no-store",
      headers: {
        accept: "application/json",
      },
    });

    if (!response.ok) {
      return Response.json(
        {
          message: "SWAPI could not return starships.",
        },
        {
          status: response.status,
        },
      );
    }

    const data = (await response.json()) as StarshipsResponse;

    return Response.json({
      ...data,
      next: normalizePaginationUrl(data.next),
      previous: normalizePaginationUrl(data.previous),
    });
  } catch {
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
