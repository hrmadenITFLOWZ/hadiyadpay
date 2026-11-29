import { NextResponse, type NextRequest } from "next/server";

import {
  cardOccasions,
  occasionRouteMap,
  type CardLanguage,
} from "./lib/card-types";

const LANGUAGE_COOKIE = "myhadiyad-language";

function isCardLanguage(
  value: string | null | undefined,
): value is CardLanguage {
  return value === "so" || value === "en" || value === "nl";
}

function getPreferredLanguage(request: NextRequest): CardLanguage {
  /*
   * 1. Een expliciete URL-keuze heeft altijd
   *    prioriteit.
   */
  const queryLanguage = request.nextUrl.searchParams.get("lang");

  if (isCardLanguage(queryLanguage)) {
    return queryLanguage;
  }

  /*
   * 2. Daarna respecteren we een taal die de
   *    bezoeker eerder zelf gekozen heeft.
   */
  const savedLanguage = request.cookies.get(LANGUAGE_COOKIE)?.value;

  if (isCardLanguage(savedLanguage)) {
    return savedLanguage;
  }

  /*
   * 3. Alleen voor nieuwe bezoekers gebruiken
   *    we Vercel-geolocatie.
   *
   *    Nederland -> Nederlands
   *    Rest wereld -> Engels
   */
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();

  if (country === "NL") {
    return "nl";
  }

  return "en";
}

function handleHome(request: NextRequest): NextResponse | null {
  if (request.nextUrl.pathname !== "/") {
    return null;
  }

  /*
   * Als ?lang al aanwezig en geldig is,
   * hoeft Proxy niet opnieuw te redirecten.
   */
  const currentLanguage = request.nextUrl.searchParams.get("lang");

  if (isCardLanguage(currentLanguage)) {
    return null;
  }

  const language = getPreferredLanguage(request);

  const destination = request.nextUrl.clone();

  destination.searchParams.set("lang", language);

  /*
   * 307: tijdelijke redirect.
   * Dit is belangrijk omdat locatie en
   * gebruikersvoorkeur kunnen veranderen.
   */
  return NextResponse.redirect(destination, 307);
}

function handleOccasionCanonicalRedirect(
  request: NextRequest,
): NextResponse | null {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);

  if (segments.length !== 2 || segments[0] !== "kaarten") {
    return null;
  }

  const occasion = cardOccasions.find((candidate) => candidate === segments[1]);

  if (!occasion) {
    return null;
  }

  const canonicalSlug = occasionRouteMap[occasion];

  if (canonicalSlug === segments[1]) {
    return null;
  }

  const destination = request.nextUrl.clone();

  destination.pathname = `/kaarten/${canonicalSlug}`;

  destination.search = "";

  const language = getPreferredLanguage(request);

  destination.searchParams.set("lang", language);

  return NextResponse.redirect(destination, 308);
}

export function proxy(request: NextRequest) {
  const homeResponse = handleHome(request);

  if (homeResponse) {
    return homeResponse;
  }

  const occasionResponse = handleOccasionCanonicalRedirect(request);

  if (occasionResponse) {
    return occasionResponse;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/kaarten/:occasion"],
};
