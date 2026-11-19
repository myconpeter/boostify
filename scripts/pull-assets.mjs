/**
 * Downloads every image and video the reference site loads, page by page.
 *
 *   node scripts/pull-assets.mjs
 *
 * Opens each public page in a real browser, scrolls to the bottom so lazy
 * images load, and saves every image/video response into
 * design-ref/assets/<page>/. Writes design-ref/assets/index.json mapping
 * each saved file to the URL it came from.
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ORIGIN = process.env.REF_ORIGIN ?? "https://boostyfi.com";
const OUT = path.resolve("design-ref/assets");
const EXECUTABLE =
  process.env.CHROME_PATH ??
  path.join(
    process.env.HOME,
    ".cache/ms-playwright/chromium-1228/chrome-linux64/chrome",
  );

const SEED_PATHS = ["/", "/media", "/legion-race"];
const MEDIA_TYPES = /^(image|video)\/|^application\/pdf|^font\//;
const SKIP_EXT = /\.(js|css|json)(\?|$)/i;

fs.mkdirSync(OUT, { recursive: true });
const index = [];
const seen = new Set();

function slugFor(urlPath) {
  return urlPath === "/" ? "home" : urlPath.replace(/^\/|\/$/g, "").replace(/\//g, "__");
}

function fileNameFor(url, contentType) {
  const u = new URL(url);
  // Next/image proxies: /_next/image?url=<real>&w=...
  const inner = u.searchParams.get("url");
  const base = path.basename(inner ? decodeURIComponent(inner).split("?")[0] : u.pathname) || "asset";
  const ext = path.extname(base) || "." + (contentType.split("/")[1] ?? "bin").split(";")[0];
  const stem = path.basename(base, path.extname(base)).slice(0, 60) || "asset";
  const hash = crypto.createHash("sha1").update(inner ?? url).digest("hex").slice(0, 6);
  return `${stem}-${hash}${ext}`;
}

async function scrollToBottom(page) {
  let last = 0;
  for (let i = 0; i < 80; i++) {
    const h = await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight * 0.8);
      return document.body.scrollHeight;
    });
    await page.waitForTimeout(250);
    const y = await page.evaluate(() => window.scrollY + window.innerHeight);
    if (y >= h && h === last) break;
    last = h;
  }
  await page.waitForTimeout(1500);
}

const browser = await chromium.launch({ executablePath: EXECUTABLE, args: ["--no-sandbox"] });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });

async function capture(urlPath) {
  const slug = slugFor(urlPath);
  const dir = path.join(OUT, slug);
  fs.mkdirSync(dir, { recursive: true });
  const page = await context.newPage();
  const pending = [];

  page.on("response", (res) => {
    const ct = res.headers()["content-type"] ?? "";
    const url = res.url();
    if (!MEDIA_TYPES.test(ct) || SKIP_EXT.test(url) || url.startsWith("data:")) return;
    // Video streams arrive as 206 ranges; refetch full file below instead.
    pending.push(
      (async () => {
        const key = new URL(url).searchParams.get("url") ?? url;
        if (seen.has(key + slug)) return;
        seen.add(key + slug);
        const name = fileNameFor(url, ct);
        try {
          const body = res.status() === 206
            ? Buffer.from(await (await fetch(url)).arrayBuffer())
            : await res.body();
          fs.writeFileSync(path.join(dir, name), body);
          index.push({ page: urlPath, file: `${slug}/${name}`, url, type: ct, bytes: body.length });
        } catch (e) {
          index.push({ page: urlPath, url, error: String(e) });
        }
      })(),
    );
  });

  console.log("->", urlPath);
  await page.goto(ORIGIN + urlPath, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
  // Open the Products menu so its preview images load too.
  await page.getByText("Products", { exact: true }).first().hover().catch(() => {});
  await page.waitForTimeout(800);
  await scrollToBottom(page);

  const links = await page.$$eval("a[href]", (as) =>
    as.map((a) => a.href),
  ).then((hrefs) =>
    hrefs
      .filter((h) => h.startsWith(ORIGIN) || /\.pdf($|\?)/i.test(h))
      .map((h) => (h.startsWith(ORIGIN) ? h.slice(ORIGIN.length) || "/" : h)),
  );
  for (const h of links.filter((l) => /^https?:/.test(l) && /\.pdf/i.test(l))) {
    try {
      const name = path.basename(new URL(h).pathname);
      fs.mkdirSync(path.join(OUT, "legal"), { recursive: true });
      fs.writeFileSync(path.join(OUT, "legal", name), Buffer.from(await (await fetch(h)).arrayBuffer()));
      index.push({ page: urlPath, file: `legal/${name}`, url: h, type: "application/pdf" });
    } catch {}
  }
  await Promise.all(pending);
  await page.close();
  return links;
}

const queue = [...SEED_PATHS];
const visited = new Set();
while (queue.length && visited.size < 40) {
  const p = queue.shift().split("#")[0].split("?")[0] || "/";
  if (visited.has(p) || /\.(png|jpg)$/i.test(p) || p.startsWith("/api")) continue;
  if (/\.pdf$/i.test(p)) {
    // Legal documents are linked as PDFs; save them directly.
    visited.add(p);
    const res = await fetch(ORIGIN + p);
    const name = path.basename(p);
    fs.mkdirSync(path.join(OUT, "legal"), { recursive: true });
    fs.writeFileSync(path.join(OUT, "legal", name), Buffer.from(await res.arrayBuffer()));
    index.push({ page: p, file: `legal/${name}`, url: ORIGIN + p, type: "application/pdf" });
    console.log("-> saved", p);
    continue;
  }
  visited.add(p);
  const links = await capture(p);
  // Only crawl one level of top-level pages (products, legal, media).
  for (const l of links) if (l.split("/").length <= 3 && !visited.has(l)) queue.push(l);
}

await browser.close();
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 2));
const ok = index.filter((i) => !i.error);
console.log(`\nSaved ${ok.length} files from ${visited.size} pages into ${OUT}`);
console.log("Pages:", [...visited].join(", "));
