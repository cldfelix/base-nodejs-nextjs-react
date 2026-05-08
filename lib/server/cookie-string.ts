/** Serializa jar de cookies (`next/headers` → `cookies()`) para o header HTTP `cookie`. */
export function stringifyCookieStore(
  store: Iterable<{ name: string; value: string }>,
): string {
  const parts: string[] = [];
  for (const c of store) {
    parts.push(`${c.name}=${encodeURIComponent(c.value)}`);
  }
  return parts.join("; ");
}
