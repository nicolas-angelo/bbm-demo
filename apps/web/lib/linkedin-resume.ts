import "server-only";

import { clerkClient, type User } from "@clerk/nextjs/server";
import type { LinkedInProfile, ResumePosition } from "@bbm/tracker/resume";

export function linkedInAccount(user: User) {
  return user.externalAccounts.find((account) =>
    ["linkedin_oidc", "oauth_linkedin_oidc", "linkedin", "oauth_linkedin"].includes(account.provider)
    && Boolean(account.providerUserId)
    && (!account.verification || account.verification.status === "verified")
  );
}

type ImportResult = {
  profile?: LinkedInProfile;
  notice: string;
  reconnect?: boolean;
};

type JsonRecord = Record<string, unknown>;

function record(value: unknown): JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as JsonRecord : {};
}

function field(value: unknown, limit = 200) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function localized(value: unknown, limit: number) {
  const data = record(value);
  const values = record(data.localized);
  const locale = record(data.preferredLocale);
  const entry = values[`${locale.language}_${locale.country}`] ?? Object.values(values)[0];
  return field(entry, limit) || field(record(entry).rawText, limit);
}

function month(value: unknown) {
  const date = record(value);
  const year = Number(date.year);
  const month = Number(date.month);
  return Number.isInteger(year) && year >= 1000 && year <= 9999
    && Number.isInteger(month) && month >= 1 && month <= 12
    ? `${year}-${String(month).padStart(2, "0")}`
    : "";
}

function positions(value: unknown) {
  const items = Array.isArray(value) ? value : record(value).elements;
  if (!Array.isArray(items)) return undefined;

  return items.slice(0, 50).flatMap((item) => {
    const position = record(item);
    const id = field(String(position.id ?? ""), 150);
    const company = field(position.localizedCompanyName) || localized(position.companyName, 200) || field(record(position.company).name);
    const title = field(position.localizedTitle) || field(position.title) || localized(position.title, 200);
    if (!id || (!title && !company)) return [];
    return [{
      id: `linkedin:${id}`,
      company,
      title,
      location: field(position.localizedLocation) || localized(record(position.geoPositionLocation).displayLocationName, 200),
      startMonth: month(position.startMonthYear ?? position.startDate),
      endMonth: month(position.endMonthYear ?? position.endDate),
      description: field(position.localizedDescription, 4000) || localized(position.description, 4000) || field(position.summary, 4000),
    } satisfies ResumePosition];
  });
}

function linkedInFetch(path: string, token: string) {
  return fetch(`https://api.linkedin.com/v2/${path}`, {
    headers: { Authorization: `Bearer ${token}`, "X-RestLi-Protocol-Version": "2.0.0" },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
}

export async function importLinkedInResume(user: User, account: NonNullable<ReturnType<typeof linkedInAccount>>): Promise<ImportResult> {
  const provider = account.provider.endsWith("linkedin_oidc") ? "linkedin_oidc" : "linkedin";
  let tokenResponse;
  try {
    const clerk = await clerkClient();
    tokenResponse = await clerk.users.getUserOauthAccessToken(user.id, provider);
  } catch (error) {
    const errors = record(error).errors;
    const codes = Array.isArray(errors) ? errors.map((entry) => record(entry).code) : [];
    if (codes.includes("oauth_shared_credentials_stored_token_not_retrievable")) {
      return {
        notice: "LinkedIn API access requires this app’s own LinkedIn credentials in Clerk. You can still edit your resume.",
        reconnect: true,
      };
    }
    return { notice: "Couldn’t access LinkedIn right now. You can edit your resume or try syncing again." };
  }

  const token = tokenResponse.data.find((entry) => entry.externalAccountId === (account.externalAccountId ?? account.id));
  if (!token) {
    return { notice: "Reconnect LinkedIn to refresh your profile access.", reconnect: true };
  }

  const scopes = new Set(`${account.approvedScopes} ${token.scopes?.join(" ") ?? ""}`.split(/[\s,]+/));
  const fullProfile = scopes.has("r_fullprofile");
  const canReadProfile = fullProfile || ["r_basicprofile", "r_liteprofile", "r_compliance"].some((scope) => scopes.has(scope));
  try {
    const [identity, extended] = await Promise.all([
      provider === "linkedin_oidc" ? linkedInFetch("userinfo", token.token) : null,
      canReadProfile || provider === "linkedin"
        ? linkedInFetch(fullProfile ? "me?projection=(localizedFirstName,localizedLastName,localizedHeadline,localizedSummary,positions)" : "me", token.token)
            .catch(() => null)
        : null,
    ]);
    const responses = [identity, extended];
    if (!responses.some((response) => response?.ok)) {
      const reconnect = responses.some((response) => response?.status === 401);
      return {
        notice: reconnect ? "Your LinkedIn access expired. Reconnect to sync your profile."
          : "Couldn’t read your LinkedIn profile. You can edit your resume or try syncing again.",
        reconnect,
      };
    }

    const basic = identity?.ok ? record(await identity.json()) : {};
    const extra = extended?.ok ? record(await extended.json()) : {};
    const fullName = field(basic.name) || field([
      field(basic.given_name) || field(extra.localizedFirstName),
      field(basic.family_name) || field(extra.localizedLastName),
    ].filter(Boolean).join(" "));
    const email = field(basic.email, 254);
    const headline = field(extra.localizedHeadline, 250) || localized(extra.headline, 250);
    const bio = field(extra.localizedSummary, 5000) || localized(extra.summary, 5000);
    const workHistory = positions(extra.positions);
    return {
      profile: {
        ...(fullName && { fullName }),
        ...(email && { email }),
        ...(headline && { headline }),
        ...(bio && { bio }),
        ...(workHistory?.length && { positions: workHistory }),
      },
      notice: bio && workHistory?.length
        ? "LinkedIn details imported. Review your changes and save."
        : "LinkedIn shared basic profile details. You can complete any missing bio or work history below.",
    };
  } catch {
    return { notice: "Couldn’t reach LinkedIn. You can edit your resume or try syncing again." };
  }
}
