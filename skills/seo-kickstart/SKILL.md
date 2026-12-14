---
name: seo-kickstart
description: Kickstart SEO for a website or web app. Opens the crawl gate, then fixes titles, headings, tables, structured data, Core Web Vitals, internal links, trust signals, backlinks, and AI search visibility on the pages that earn money. Use when launching a site, asking why a site does not rank or show up in ChatGPT or Perplexity, or asking for an SEO audit, setup, or checklist.
argument-hint: "Optional: domain, money pages, and target queries (e.g. 'acme.dev, /pricing for invoicing software')"
metadata:
  category: Shipping
  icon: search
  title: "seo-kickstart: SEO Setup Skill for AI Coding Agents"
---

# SEO kickstart

Fix what stops crawlers before touching any copy. A better title on a page Bing cannot fetch earns nothing, so every step below waits on the one before it.

## 1. Find the money pages

Name the domain, the main conversion (signup, purchase, contact), and the 1-3 pages that drive it. Pick one primary query per page from Search Console when connected, or infer it from the slug, H1, and copy. Detect the framework from `package.json`, then locate robots, sitemap, middleware, metadata helpers, layouts, and dynamic routes. Ask once when the repo does not say which pages earn money.

Done when you can name each money page and its query.

## 2. Open the crawl gate

Run these against production, or against `next build && next start` (or the framework's production server) before deploy:

```bash
SITE=https://example.com
curl -s $SITE/robots.txt
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' $SITE/sitemap.xml
curl -s -o /dev/null -w '%{http_code}\n' $SITE/no-such-page-xyz
curl -sIL $SITE/pricing | grep -iE '^(HTTP|location)'
curl -s $SITE/pricing | grep -iE 'rel="canonical"|name="robots"'
```

1. **Robots.** Default-allow with `User-agent: *` and disallow only private paths that exist (`/api/`, `/admin/`). Never disallow `/_next/`, CSS, or JS; Google renders the page with them. A robots file that allows only Googlebot erases the site from Bing, and Bing's index feeds ChatGPT search, Copilot, and DuckDuckGo.
2. **Search and AI crawlers.** `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot` must get a 200, not a WAF challenge. Training crawlers (`GPTBot`, `Google-Extended`, `CCBot`) are the owner's call; ask once, since blocking them leaves search ranking alone.
3. **Sitemap.** Return XML listing only canonical, indexable, 200 URLs, generated from the same data as the routes. A `Sitemap:` line pointing at a 404 wastes the fix.
4. **Soft 404s.** Unknown paths return 404. A catch-all dynamic segment that renders for every path turns each typo into a duplicate of the home page; set `dynamicParams = false` or call `notFound()` for unknown params.
5. **Canonical and index flags.** Every indexable page carries a self-referencing absolute canonical from the metadata helper. Gate `noindex` on the environment, never on a hardcoded flag left over from staging. Redirects take one hop at most.
6. **One host.** `http://`, `www` or apex, and trailing-slash variants each 301 in one hop to a single HTTPS origin, and canonicals, sitemap, and internal links use that origin. Mixed content and split hosts divide signals between duplicate URLs.
7. **Server HTML.** Title, H1, body copy, prices, and nav links appear in the raw HTML. Most AI crawlers do not run JavaScript, so a client-fetched pricing table tells ChatGPT the product has no public price. Check with the [stripped grep](#check-prices-in-server-html).

Done when every command above prints the passing result and no money page depends on client JavaScript for its copy.

## 3. Fix each money page

Check every line against the page's primary query, and fix only what fails:

1. **Title, 40-55 characters.** Primary query first, then a concrete modifier (price, count, year, outcome), then brand. Unique per URL; never `Home`, `About`, or a bare category.
2. **Meta description, 120-155 characters.** States what the visitor gets. Unique per URL.
3. **One H1.** Matches the title topic. Demote stray `#` headings inside MDX bodies to `##`.
4. **Lead.** Answers the query in the first 40-100 words, before any backstory. LLMs and featured snippets quote the opening.
5. **Question H2s.** Turn `Overview` and `Features` into sub-intents: `What is X?`, `How much does X cost?`, `X vs Y`, `How to ...`.
6. **One semantic table.** Pricing tiers, specs, limits, and comparisons go in a `<table>` with `<caption>`, `<thead>`, and `<th scope>`. Card grids and icon-only attributes read as empty to crawlers.
7. **Visible Q&A.** Answer 3-5 real objections with verified product facts. Skip `FAQPage` markup on every page; the visible answers do the work.
8. **Structured data.** JSON-LD matching visible content only: `Organization` and `WebSite` on the home page, `Product` with `Offer` on pricing, `Article` with author and dates on posts, `BreadcrumbList` on nested pages.
9. **Social preview.** `og:title`, `og:description`, a 1200x630 `og:image`, and `twitter:card`.
10. **Slug.** Short, lowercase, words from the query. Never change a ranking slug without a 301.
11. **Images.** Descriptive file names, `alt` text that says what the image shows, explicit `width` and `height`, modern formats (AVIF or WebP), and lazy loading below the fold only. Never lazy-load the hero.
12. **Speed.** Core Web Vitals pass at the 75th percentile on mobile: LCP under 2.5s, INP under 200ms, CLS under 0.1. Check field data in Search Console or PageSpeed Insights; lab scores alone miss real devices.

Leave a page alone when it passes every line. Edits under 30 words with no structural change do not move rankings, so they only add churn. Never fabricate stats, prices, reviews, or customer names to fill a section.

Done when each money page passes all 12 lines or you named the line the user overrode.

## 4. Route links to money pages

Put money pages one click from the home page as real `<a href>` links in server-rendered `<nav>`; click-only menus and JS-unmounted mobile nav hide them. Give each money page 3 or more links from related body copy, since nav and footer links repeat on every page and carry no topic. Anchors run 3-7 descriptive words that say what the target does, vary across pages, and never read `click here`. Keep internal links dofollow.

Prune what dilutes the site: thin pages, off-topic stubs, and `?sort=` or `?q=` variants get `noindex`. Add `Disallow` only after they drop out of the index, because a blocked URL cannot be recrawled to see its `noindex`. When the H1, Q&A, and `llms.txt` state the same count or price, read it from one constant derived from the data (`items.length`); Google and LLMs trust none of three numbers that disagree.

Keep a locale only when it is fully translated, with clean `/de/` style paths, reciprocal `hreflang`, and `x-default`. Never redirect by IP or browser language.

Done when no money page has fewer than 3 contextual inbound links.

## 5. Get read by AI search

Serve `/llms.txt` from a route handler that reads the same data as the pages, so it never drifts. Use one entity name, one-line description, and logo across the home page, `Organization` JSON-LD, social profiles, and `sameAs`. Open each section with a self-contained answer, since LLMs quote sections rather than whole pages.

Done when a stripped `curl` of each money page shows its prices, limits, and answers as plain text.

## 6. Earn trust and links

1. **Show who stands behind it.** An about page, a contact route, and named authors with a bio and `Person` JSON-LD on posts. Thin anonymous pages lose to ones with visible experience on queries about money, health, or safety.
2. **Earn links that send traffic.** Contextual links from pages that rank and get visits beat any count of directory or sitewide links. Start with what already exists: unlinked brand mentions, partners, integrations, and listings in the category's real directories.
3. **Build links into the product.** Public share URLs, embeds, and "made with" badges link back with the brand name as anchor. Keyword-rich widget anchors read as a link scheme.
4. **Local businesses only.** Claim the Google Business Profile, keep name, address, and phone identical everywhere, and add `LocalBusiness` JSON-LD. Give each real location its own page.

Never buy links or swap them in bulk. Done when the roadmap names the first 5 link targets and why each one fits.

## 7. Measure

Verify the domain in Google Search Console and Bing Webmaster Tools, submit the sitemap to both, and request indexing for each money page. After 2-4 weeks, work the query data in this order:

1. **Striking distance.** Queries at positions 5-20 with real impressions. Strengthen the page that already ranks before writing a new one.
2. **CTR leaks.** Positions 1-8 with click-through well below neighboring positions. Rewrite the title and description.
3. **Cannibalization.** Two URLs ranking for one query. Merge them with a 301, or split the intent.

For one page stuck at positions 5-20 on a query that earns money, run a 30-day sprint on that page alone: add internal links to it daily, tune it against the pages outranking it, and log the position each day.

## Recipes

### Default-allow robots in Next.js

```ts
// app/robots.ts
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin/'] }],
    sitemap: 'https://example.com/sitemap.xml',
  }
}
```

### Check prices in server HTML

```bash
for UA in Bingbot OAI-SearchBot PerplexityBot; do
  echo "$UA: $(curl -s -A "$UA" $SITE/pricing \
    | perl -0pe 's/<script\b.*?<\/script>//gs; s/<!--.*?-->//gs; s/<head>.*?<\/head>//s' \
    | grep -oE '\$[0-9][0-9,.]*' | sort -u | tr '\n' ' ')"
done
```

Strip scripts, comments, and `<head>` first. Framework payloads inline the copy in `<script>` tags and fool a raw grep, and a price inside `<title>` is not a pricing table.

## Report

Pass the project's typecheck, lint, and build, then rerun the step 2 commands. Report in four parts: a scorecard of at most 10 rows (check, pass or fix, action), the fixes shipped with files changed, the verification output, and `seo/roadmap.md` for everything not fixed. Order the roadmap by step, give each row one plain sentence on what traffic it blocks and a first action, and list cosmetic leftovers (alt text, meta length off by a few characters) once at the bottom.
