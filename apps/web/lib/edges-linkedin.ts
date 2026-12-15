import "server-only";

import { auth } from "@clerk/nextjs/server";

const actions = {
  profile: "linkedin-extract-people",
  experiences: "linkedin-extract-people-experiences",
};

type Action = keyof typeof actions;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function string(value: unknown) {
  return typeof value === "string" ? value : null;
}

function publicProfileUrl(value: unknown) {
  const input = string(value)?.trim();
  if (!input || input.length > 2048) return null;

  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port ||
        !/^(?:[a-z]{2,3}\.)?linkedin\.com$/.test(url.hostname)) return null;

    const pathname = url.pathname.replace(/\/$/, "");
    const [kind, ...segments] = pathname.slice(1).split("/");
    if (kind === "in" ? segments.length !== 1 : kind !== "pub" || segments.length < 1) return null;
    if (segments.some((segment) => !/^[\p{L}\p{N}\p{M}_.-]+$/u.test(decodeURIComponent(segment)))) return null;

    return `https://www.linkedin.com${pathname}`;
  } catch {
    return null;
  }
}

function json(body: object, status = 200, retryAfter?: string | null) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (retryAfter) headers.set("Retry-After", retryAfter);
  return Response.json(body, { status, headers });
}

function providerFailure(response: Response) {
  switch (response.status) {
    case 400:
    case 422:
      return json({ error: "Edges could not process the LinkedIn profile URL or cursor." }, 400);
    case 404:
      return json({ error: "LinkedIn profile was not found." }, 404);
    case 429:
      return json({ error: "LinkedIn lookup is rate limited. Try again shortly." }, 429, response.headers.get("Retry-After"));
    default:
      return json({ error: "Edges could not complete the LinkedIn lookup." }, 502);
  }
}

function nextCursor(response: Response) {
  const next = response.headers.get("X-Pagination-Next")?.trim();
  if (!next) return null;
  if (!/^(?:https?:\/\/|\/v1\/actions\/|\?cursor=)/i.test(next)) return next;
  try {
    return new URL(next, "https://api.edges.run").searchParams.get("cursor");
  } catch {
    return null;
  }
}

export async function handleEdgesLinkedIn(request: Request, action: Action) {
  const { userId } = await auth();
  if (!userId) return json({ error: "Sign in to look up a LinkedIn profile." }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Send an application/json request body." }, 415);
  }

  const body = record(await request.json().catch(() => null));
  const profileUrl = publicProfileUrl(body.profileUrl);
  if (!profileUrl) return json({ error: "Enter a public LinkedIn profile URL." }, 400);

  const cursor = string(body.cursor);
  if (action === "experiences" && body.cursor !== undefined && (!cursor?.trim() || cursor.length > 4096)) {
    return json({ error: "Use the nextCursor from the previous work-history response." }, 400);
  }

  const apiKey = process.env.EDGES_API_KEY?.trim();
  if (!apiKey) return json({ error: "LinkedIn lookup is temporarily unavailable." }, 503);

  const url = new URL(`https://api.edges.run/v1/actions/${actions[action]}/run/live`);
  if (action === "experiences" && cursor) url.searchParams.set("cursor", cursor);
  const timeout = AbortSignal.timeout(10_000);

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "X-API-Key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { linkedin_profile_url: profileUrl },
        identity_mode: "managed",
        ...(action === "profile" && { parameters: { sections: true } }),
      }),
      cache: "no-store",
      redirect: "error",
      signal: timeout,
    });
    if (!upstream.ok) return providerFailure(upstream);

    const data = record(await upstream.json());
    if (action === "experiences") {
      if (!Array.isArray(data.experiences)) {
        return json({ error: "Edges returned an unexpected work-history response." }, 502);
      }
      const experiences = data.experiences.flatMap((value) => {
        const role = record(value);
        const title = string(role.title);
        const company = string(role.company_name);
        if (!title && !company) return [];
        return [{
          title,
          company,
          location: string(role.location),
          dateRange: string(role.date),
          description: string(role.description),
          companyDescription: string(role.company_description),
        }];
      });
      return json({ experiences, nextCursor: nextCursor(upstream) });
    }

    const fullName = string(data.full_name) ??
      ([string(data.first_name), string(data.last_name)].filter(Boolean).join(" ") || null);
    const headline = string(data.headline);
    if (!fullName && !headline && !publicProfileUrl(data.linkedin_profile_url)) {
      return json({ error: "Edges returned an unexpected profile response." }, 502);
    }

    return json({
      profile: {
        profileUrl,
        fullName,
        headline,
        bio: string(data.summary),
        location: string(data.location),
        currentTitle: string(data.job_title),
        currentCompany: string(data.company_name),
      },
    });
  } catch {
    return timeout.aborted
      ? json({ error: "The LinkedIn lookup timed out. Try again." }, 504)
      : json({ error: "Edges could not complete the LinkedIn lookup." }, 502);
  }
}
