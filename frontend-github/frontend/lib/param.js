// Reads the last part of the URL, whether Next.js passes the original or the rewritten address
export function param(req, prefix, key) {
  const url = new URL(req.url);
  if (url.pathname.startsWith(prefix)) return url.pathname.slice(prefix.length);
  return url.searchParams.get(key) || "";
}
