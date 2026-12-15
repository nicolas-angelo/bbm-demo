const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export function formatTrackerDate(value: string | null) {
  return value ? dateFormat.format(new Date(value)) : "—";
}
