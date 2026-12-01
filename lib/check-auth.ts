import { createHash, timingSafeEqual } from "node:crypto";

function matchesSecret(candidate: string, expected: string): boolean {
  const candidateHash = createHash("sha256").update(candidate).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(candidateHash, expectedHash);
}

export function isCheckAuthorized(authorization: string | null): boolean {
  const username = process.env.CHECK_USER;
  const password = process.env.CHECK_PASSWORD;

  if (!username || !password || !authorization?.startsWith("Basic ")) {
    return false;
  }

  try {
    const credentials = Buffer.from(authorization.slice(6), "base64").toString("utf8");
    const separator = credentials.indexOf(":");

    if (separator < 0) return false;

    return (
      matchesSecret(credentials.slice(0, separator), username) &&
      matchesSecret(credentials.slice(separator + 1), password)
    );
  } catch {
    return false;
  }
}
