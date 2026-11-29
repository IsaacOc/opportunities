import { STAGE_LABEL } from "./api";

/**
 * A readable name for a candidate. The ATS API only returns profile ids
 * (prof_jane_doe style in dev, opaque ids in production), so fall back to a
 * short reference rather than showing a raw id.
 */
export function candidateName(profileId: string): string {
  const id = profileId.replace(/^prof_/, "");
  if (/^[a-z]+(_[a-z]+)+$/i.test(id)) {
    return id
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }
  return `Candidate ${id.slice(-6).toUpperCase()}`;
}

export function stageLabel(stage: string): string {
  return STAGE_LABEL[stage] || stage.charAt(0).toUpperCase() + stage.slice(1);
}

export function sourceLabel(source: string): string {
  const map: Record<string, string> = {
    talent: "Suggested match",
    manual: "Added by you",
    board: "Applied on the job board",
    apply: "Applied",
  };
  return map[source] || (source ? source.charAt(0).toUpperCase() + source.slice(1) : "");
}

export function when(iso?: string): string {
  if (!iso) return "Time to be confirmed";
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function errorText(e: unknown): string {
  // Never show raw transport errors; keep the plain cause.
  const msg = e instanceof Error ? e.message : String(e ?? "");
  if (/failed to fetch|network/i.test(msg)) return "We could not reach Hire. Check your connection and try again.";
  if (/unauth|401|403|permission/i.test(msg)) return "Your session has ended or you do not have access. Sign in again.";
  return "Something went wrong. Try again in a moment.";
}
