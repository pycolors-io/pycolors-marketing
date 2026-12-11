// One navigation in the same tab. Keep the claim out of public URLs, referrers and analytics.
const key = "pycolors:projects-claim-transfer";
export function stageProjectsClaim(token: string) {
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({ token, until: Date.now() + 60_000 }),
    );
    return true;
  } catch {
    return false;
  }
}

export function takeProjectsClaim(): string {
  try {
    const raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (!raw) return "";
    const claim = JSON.parse(raw);
    return typeof claim?.token === "string" &&
      /^[a-f0-9]{64}$/i.test(claim.token) &&
      Number.isFinite(claim.until) &&
      claim.until > Date.now()
      ? claim.token
      : "";
  } catch {
    return "";
  }
}
