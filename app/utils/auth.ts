export function getTokensFromRequest(request: Request): {
  access_token: string;
  refresh_token: string;
  expires_at: number;
} | null {
  const cookieHeader = request.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("sb_tokens="));

  if (!match) return null;
  try {
    const encoded = decodeURIComponent(match.split("=").slice(1).join("="));
    return JSON.parse(Buffer.from(encoded, "base64").toString("utf-8"));
  } catch {
    return null;
  }
}
