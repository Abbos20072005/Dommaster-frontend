// hreflang check (BLD-809): one address per language, the same in both versions of a page.
//
//   node scripts/check-hreflang.mjs [--base http://localhost:3000] [path ...]
//
// Without paths it checks the two examples of the task. Every page must answer 200, name itself as
// canonical, be indexable, send no `Link: rel=alternate` header and give the same hreflang links as
// its translation.
import { parseArgs } from 'node:util';

const SITE = 'https://buildex.uz';
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { base: { type: 'string', default: SITE } }
});
const base = new URL(values.base).origin;
const paths = positionals.length
  ? positionals
  : [
      '/uz/product/oshxona-aralashtirgichi-casela-cl55901-9969',
      '/ru/catalog/elektrooborudovanie/rozetki-vyklyuchateli/rozetki?page=2'
    ];

const failures = [];
const read = async (url) => {
  const res = await fetch(base + url.replace(SITE, ''), {
    redirect: 'manual',
    signal: AbortSignal.timeout(120_000)
  });
  const html = await res.text();
  const fail = (text) => failures.push(`${url}: ${text}`);
  if (res.status !== 200) fail(`status ${res.status}`);
  if (/rel="?alternate/.test(res.headers.get('link') ?? '')) fail('Link header has alternates');
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) fail('noindex');
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (canonical !== SITE + url.replace(SITE, '')) fail(`canonical ${canonical}`);
  const links = [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)];
  return { fail, links: Object.fromEntries(links.map(([, language, href]) => [language, href])) };
};

for (const path of paths) {
  const page = await read(path);
  const { ru, uz } = page.links;
  if (!ru || !uz) {
    page.fail('no hreflang ru / uz');
    continue;
  }
  const own = SITE + path;
  if (own !== ru && own !== uz) page.fail('does not name itself');
  if (page.links['x-default'] !== ru) page.fail('x-default is not the Russian address');
  const other = await read(own === ru ? uz : ru);
  if (JSON.stringify(other.links) !== JSON.stringify(page.links))
    other.fail(`hreflang differs from ${path}`);
}

console.log(failures.join('\n') || `OK: ${paths.length} pages and their translations`);
process.exitCode = failures.length ? 1 : 0;
