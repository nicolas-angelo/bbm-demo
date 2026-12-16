import { createHash } from "node:crypto";

import { auth } from "@clerk/nextjs/server";
import type { LinkedInProfile } from "@repo/shared/resume";

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function string(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function profileIdFromUrl(value: unknown) {
  const input = string(value);
  if (!input || input.length > 2048) return null;

  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.port ||
        !/^(?:[a-z]{2,3}\.)?linkedin\.com$/.test(url.hostname)) return null;

    const match = /^\/in\/([^/]+)\/?$/.exec(url.pathname);
    const profileId = match && decodeURIComponent(match[1]);
    return profileId && /^[\p{L}\p{N}\p{M}_.-]+$/u.test(profileId) && ![".", ".."].includes(profileId)
      ? profileId
      : null;
  } catch {
    return null;
  }
}

function json(body: object, status = 200, retryAfter?: string | null) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (retryAfter) headers.set("Retry-After", retryAfter);
  return Response.json(body, { status, headers });
}

function location(value: unknown) {
  const details = record(value);
  return string(value) ?? string(details.fullLocation) ?? string(details.geoLocationName);
}

function experienceDate(value: unknown) {
  const { year, month } = record(value);
  return typeof year === "number" && Number.isInteger(year) && year > 0
    ? { year, month: typeof month === "number" && Number.isInteger(month) && month >= 1 && month <= 12 ? month : null }
    : string(value);
}

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function resumeMonth(value: ReturnType<typeof experienceDate> | undefined): string {
  if (value && typeof value === "object") {
    return value.month && value.year >= 1000 && value.year <= 9999
      ? `${value.year}-${String(value.month).padStart(2, "0")}`
      : "";
  }
  const iso = value?.match(/^([1-9]\d{3}-(?:0[1-9]|1[0-2]))(?:-\d{2}(?:T.*)?)?$/);
  if (iso) return iso[1];
  const named = value?.match(/^([a-z]{3,9})\s+([1-9]\d{3})$/i);
  if (!named) return "";
  const month = months.indexOf(named[1].slice(0, 3).toLowerCase()) + 1;
  return month ? `${named[2]}-${String(month).padStart(2, "0")}` : "";
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return json({ error: "Sign in to look up a LinkedIn profile." }, 401);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Send an application/json request body." }, 415);
  }

  const body = record(await request.json().catch(() => null));
  const profileId = profileIdFromUrl(body.profileUrl);
  if (!profileId) return json({ error: "Enter a LinkedIn profile URL with an /in/ path." }, 400);

  const apiKey = process.env.CS_API_KEY?.trim();
  if (!apiKey) return json({ error: "LinkedIn lookup is temporarily unavailable." }, 503);

  const timeout = AbortSignal.timeout(15_000);
  try {
    const upstream = await fetch("https://api.connectsafely.ai/linkedin/profile", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, includeExperience: true }),
      cache: "no-store",
      redirect: "error",
      signal: timeout,
    });
    if (upstream.status === 429) {
      return json({ error: "LinkedIn lookup is rate limited. Try again shortly." }, 429, upstream.headers.get("Retry-After"));
    }
    if (upstream.status === 404) {
      return json({ error: "ConnectSafely couldn’t find the profile or a connected LinkedIn account." }, 404);
    }
    if (!upstream.ok) {
      const failure = record(await upstream.json().catch(() => null));
      const message = string(failure.error) ?? string(record(failure.error).message) ?? string(failure.message);
      if (message === "Failed to get LinkedIn authentication credentials") {
        return json({ error: "LinkedIn import is unavailable. Connect a LinkedIn account in the ConnectSafely dashboard, then try again." }, 503);
      }
      return json({ error: "ConnectSafely could not complete the LinkedIn lookup." }, 502);
    }

    const data = record(await upstream.json());
    const profile = record(data.profile);
    if (data.success !== true || !data.profile || (data.experience != null && !Array.isArray(data.experience))) {
      return json({ error: "ConnectSafely returned an unexpected LinkedIn response." }, 502);
    }
    if (Object.keys(profile).length === 0) return json({ error: "LinkedIn profile was not found." }, 404);

    const rows = Array.isArray(data.experience) ? data.experience : [];
    const experiences = rows.flatMap((row) => {
      const role = record(row);
      const title = string(role.title);
      const company = string(role.companyName);
      if (!title && !company) return [];
      const dates = record(role.dateRange);
      return [{
        title,
        company,
        location: location(role.location),
        startDate: experienceDate(role.startDate ?? dates.start),
        endDate: experienceDate(role.endDate ?? dates.end),
        dateRange: string(role.dateRange) ?? string(role.date),
        description: string(role.description),
        isCurrent: typeof role.isCurrent === "boolean" ? role.isCurrent : null,
      }];
    });

    const currentRole = experiences.find((role) => role.isCurrent === true);
    const details = {
      profileUrl: `https://www.linkedin.com/in/${encodeURIComponent(profileId)}`,
      fullName: string(profile.fullName) ??
        ([string(profile.firstName), string(profile.lastName)].filter(Boolean).join(" ") || null),
      headline: string(profile.headline),
      bio: string(profile.summary) ?? string(profile.about),
      location: location(profile.geoLocation) ?? location(profile.location),
      currentTitle: string(profile.jobTitle) ?? currentRole?.title ?? null,
      currentCompany: string(profile.companyName) ?? currentRole?.company ?? null,
    };
    const positionCounts = new Map<string, number>();
    const resumeProfile: LinkedInProfile = {
      linkedinProfileUrl: details.profileUrl,
      ...(details.fullName && { fullName: details.fullName.slice(0, 200) }),
      ...(details.headline && { headline: details.headline.slice(0, 250) }),
      ...(details.bio && { bio: details.bio.slice(0, 5000) }),
      positions: experiences.slice(0, 50).map((role) => {
        const [rangeStart, rangeEnd] = role.dateRange?.split(/\s+[-–—]\s+|\s*[–—]\s*/) ?? [];
        const startMonth = resumeMonth(role.startDate) || resumeMonth(rangeStart);
        const endMonth = role.isCurrent ? "" : resumeMonth(role.endDate) || resumeMonth(rangeEnd);
        const key = JSON.stringify([profileId, role.company, role.title, startMonth || rangeStart]).toLowerCase();
        const positionId = createHash("sha256").update(key).digest("base64url");
        const count = (positionCounts.get(positionId) ?? 0) + 1;
        positionCounts.set(positionId, count);
        return {
          id: `linkedin-url:${positionId}:${count}`,
          title: role.title?.slice(0, 200) ?? "",
          company: role.company?.slice(0, 200) ?? "",
          location: role.location?.slice(0, 200) ?? "",
          startMonth,
          endMonth,
          description: role.description?.slice(0, 4000) ?? "",
        };
      }),
    };
    return json({ profile: details, experiences, resumeProfile });
  } catch {
    return timeout.aborted
      ? json({ error: "The LinkedIn lookup timed out. Try again." }, 504)
      : json({ error: "ConnectSafely could not complete the LinkedIn lookup." }, 502);
  }
}
