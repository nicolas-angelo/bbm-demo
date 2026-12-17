import { navigation } from "./navigation";

export const onboardingPath = "/onboarding";
export const workspacePathHeader = "x-bbm-workspace-path";

export function onboardingHref(returnTo: string) {
  return `${onboardingPath}?${new URLSearchParams({ returnTo: safeOnboardingReturnTo(returnTo) })}`;
}

export function safePersonalizationReturnTo(value: string | null | undefined) {
  const returnTo = safeOnboardingReturnTo(value);
  const pathname = returnTo.split(/[?#]/, 1)[0].replace(/\/+$/, "");
  return pathname === navigation.personalization.href ? "/" : returnTo;
}

export function personalizationHref(returnTo: string) {
  const destination = safePersonalizationReturnTo(returnTo);
  return destination === "/"
    ? navigation.personalization.href
    : `${navigation.personalization.href}?${new URLSearchParams({ returnTo: destination })}`;
}

export function safeOnboardingReturnTo(value: string | null | undefined) {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\") || /\s/.test(value)) {
    return "/";
  }

  try {
    const origin = "https://workspace.invalid";
    const url = new URL(value, origin);
    const pathname = new URL(decodeURIComponent(url.pathname), origin).pathname;
    if (
      url.origin !== origin ||
      /^(?:\/onboarding|\/auth|\/api|\/_next)(?:\/|$)/i.test(pathname) ||
      pathname.startsWith("//") ||
      /%2f|%5c/i.test(url.pathname)
    ) {
      return "/";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
