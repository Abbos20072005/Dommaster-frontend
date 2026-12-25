// SEO check after the move to the new server (BLD-765).
//
//   node scripts/check-seo-urls.mjs urls.csv [--base https://staging.example] [--out report.md]
//
// `urls.csv`: the export of Search Console / Yandex Webmaster (any text or CSV: every http(s)
// address found in it is checked; a Cyrillic path must be percent-encoded, as the exports are).
// An address passes with a 200 or with ONE permanent redirect to a 200. `--base` asks another
// server for the same paths.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const SITE = 'https://buildex.uz';
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { base: { type: 'string', default: SITE }, out: { type: 'string' } }
});
const base = new URL(values.base).origin;
const onBase = (url) => {
  const { pathname, search, hostname } = new URL(url, base);
  return /(^|\.)buildex\.uz$/.test(hostname) ? base + pathname + search : url;
};

const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30_000) });
const request = async (url) => {
  try {
    return await get(url);
  } catch (error) {
    return { status: error.cause?.code ?? error.name, headers: new Headers() };
  }
};

const checkUrl = async (url) => {
  const first = await request(onBase(url));
  if (first.status === 200) return { url, result: '200', ok: true };
  const location = first.headers.get('location');
  if (!location) return { url, result: String(first.status), ok: false };
  const target = new URL(location, onBase(url)).href;
  const second = await request(onBase(target));
  return {
    url,
    result: `${first.status} → ${second.status} ${target}`,
    ok: [301, 308].includes(first.status) && second.status === 200
  };
};

/** The files every crawler and phone asks for, and the tags of the home page. */
const checkSite = async () => {
  const rows = [];
  const add = (name, ok, result = '') => rows.push({ url: name, result, ok });
  const files = {
    '/robots.txt': /Sitemap: https:\/\/buildex\.uz\/sitemap\.xml/,
    '/sitemap.xml': /<sitemapindex/,
    '/llms.txt': /BUILDEX/i,
    '/.well-known/assetlinks.json': /uz\.buildex\.app/,
    '/.well-known/apple-app-site-association': /applinks/
  };
  const texts = {};
  for (const [path, expected] of Object.entries(files)) {
    const res = await request(base + path);
    texts[path] = res.status === 200 ? await res.text() : '';
    add(path, expected.test(texts[path]), String(res.status));
  }
  for (const [, loc] of texts['/sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const res = await request(onBase(loc));
    const count = res.status === 200 ? (await res.text()).split('<url>').length - 1 : 0;
    add(new URL(loc).pathname, count > 0, `${res.status}, ${count} URL`);
  }
  // the home page and the first product of the sitemaps
  const pages = ['/ru', '/uz'];
  const products = /<loc>([^<]*sitemaps\/products[^<]*)<\/loc>/.exec(texts['/sitemap.xml'])?.[1];
  if (products) {
    const res = await request(onBase(products));
    const product = /<loc>([^<]+)<\/loc>/.exec(res.status === 200 ? await res.text() : '')?.[1];
    if (product) pages.push(new URL(product).pathname);
  }
  for (const path of pages) {
    const res = await request(base + path);
    const html = res.status === 200 ? await res.text() : '';
    add(`${path} canonical`, /rel="canonical"/.test(html));
    add(`${path} hreflang`, /hreflang=/i.test(html));
    add(`${path} JSON-LD`, html.includes('application/ld+json'));
    if (path === '/ru' || path === '/uz') {
      add(`${path} google-site-verification`, html.includes('google-site-verification'));
      add(`${path} yandex-verification`, html.includes('yandex-verification'));
    }
    // og:image and the images of the JSON-LD must open (after the move to the CDN)
    const images = [
      /property="og:image" content="([^"]+)"/.exec(html)?.[1],
      /"image":\[?"([^"]+)"/.exec(html)?.[1]
    ].filter(Boolean);
    for (const image of new Set(images)) {
      const imageRes = await request(onBase(image));
      add(`${path} image ${image}`, imageRes.status === 200, String(imageRes.status));
    }
  }
  return rows;
};

const table = (rows) =>
  ['| URL | Natija | OK |', '| --- | --- | --- |']
    .concat(rows.map((r) => `| ${r.url} | ${r.result} | ${r.ok ? '✅' : '❌'} |`))
    .join('\n');

const urls = [
  ...new Set(
    positionals.flatMap((file) => readFileSync(file, 'utf8').match(/https?:\/\/[^\s",;]+/g) ?? [])
  )
];
const checked = [];
// skinflint: 5 at a time, so that a small server is not overloaded
for (let i = 0; i < urls.length; i += 5) {
  checked.push(...(await Promise.all(urls.slice(i, i + 5).map(checkUrl))));
}
const site = await checkSite();
const failed = [...checked, ...site].filter((row) => !row.ok);
const report = [
  `# SEO tekshiruvi: ${base}`,
  `Eski URL: ${checked.length}, xato: ${checked.filter((r) => !r.ok).length}. Sayt fayllari: ${site.length}, xato: ${site.filter((r) => !r.ok).length}.`,
  '## Sayt fayllari va teglar',
  table(site),
  '## Eski URL lar',
  table(checked)
].join('\n\n');

if (values.out) writeFileSync(values.out, `${report}\n`);
else console.log(report);
process.exitCode = failed.length ? 1 : 0;
