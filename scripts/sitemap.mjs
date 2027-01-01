// Generates public/sitemap.xml and public/robots.txt. Runs automatically before `npm run build`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

function envValue(name) {
  if (process.env[name]) return process.env[name];
  for (const file of [".env.production.local", ".env.production", ".env.local", ".env"]) {
    if (!existsSync(file)) continue;
    const m = readFileSync(file, "utf8").match(new RegExp(`^${name}=(.*)$`, "m"));
    if (m && m[1].trim()) return m[1].trim();
  }
  return "";
}

const site = (envValue("VITE_SITE_URL") || "https://example.org").replace(/\/$/, "");
if (site === "https://example.org") console.warn("[sitemap] VITE_SITE_URL is not set: using https://example.org. Set it in .env.production.");

const read = (f) => readFileSync(f, "utf8");
const all = (src, re) => [...src.matchAll(re)].map((m) => m[1]);

// Pages come from the navigation config; detail pages from the data files.
const pages = all(read("src/data/site.ts"), /path:\s*"(\/[^"]*)"/g);
const activities = all(read("src/data/mock/activities.ts"), /slug:\s*"([^"]+)"/g).map((s) => `/activities/${s}`);
// Slugs starting with "sample-" are placeholder content and stay out of the sitemap.
const news = all(read("src/data/mock/news.ts"), /slug:\s*"([^"]+)"/g).filter((s) => !s.startsWith("sample-")).map((s) => `/news/${s}`);

/** Published articles, both language versions. Without an answer from the API the sitemap is written without them: it never stops a build. */
async function articles() {
  const api = envValue("VITE_API_BASE_URL").replace(/\/+$/, "");
  if (!api) return [];
  try {
    const found = [];
    for (let page = 1, last = 1; page <= last && page <= 50; page++) {
      const res = await fetch(`${api}/api/v1/blogs?limit=100&page=${page}`, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`the API answered ${res.status}`);
      const body = await res.json();
      for (const a of body.data) for (const slug of Object.values(a.slugs)) if (/^[a-z0-9-]+$/.test(slug)) found.push(`/blog/${slug}`);
      last = body.pagination.totalPages;
    }
    return found;
  } catch (err) {
    console.warn(`[sitemap] Blog articles left out: ${err.message}`);
    return [];
  }
}

const urls = [...new Set([...pages, ...activities, ...news, ...(await articles())])];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map((u) => `  <url><loc>${site}${u === "/" ? "" : u}</loc><lastmod>${today}</lastmod></url>`)
  .join("\n")}\n</urlset>\n`;

writeFileSync("public/sitemap.xml", xml);
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\nDisallow: /design-system\nDisallow: /admin\nDisallow: /donations/result\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[sitemap] ${urls.length} URLs written for ${site}`);
