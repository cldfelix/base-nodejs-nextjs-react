/** Base absoluta atual (útil para `fetch` RSC nas próprias rotas API). */
export function resolveRequestOrigin(headersList: Headers): string {
  const host =
    headersList.get("x-forwarded-host") ?? headersList.get("host") ?? null;
  if (!host || host.trim() === "") {
    const port = process.env.PORT ?? "3000";
    return `http://127.0.0.1:${port}`;
  }

  let proto =
    headersList.get("x-forwarded-proto") ??
    headersList.get("x-forwarded-protocol") ??
    null;
  const hostLc = host.toLowerCase();

  if (!proto || proto.trim() === "") {
    proto =
      hostLc.startsWith(`localhost`) || hostLc.startsWith(`127.0.0.1`)
        ? `http`
        : `https`;
  }

  const segments = proto.split(`,`);
  const rawSegment = segments[0].trim();
  const normalizedProto =
    rawSegment.length > 0 ? rawSegment.toLowerCase() : `http`;

  return `${normalizedProto}://${host}`;
}
