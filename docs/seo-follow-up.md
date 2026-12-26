# SEO, GEO and AEO follow-up details

- Confirm the exact postal address, including street number, postal code and whether the centre accepts visits. The existing contact page lists “Behind Hotel Teej, Bani Park, Jaipur, India”; no further address has been invented.
- Confirm current fee, duration, location/mode, availability and booking requirements for each service; the new pages ask visitors to contact the centre for these details.
- Confirm the duration, prerequisites, schedule and in-person availability for each course. Existing listed prices and online guidance are retained; checkout routes are unchanged.
- Confirm who authored each article and the original publication dates. The site identifies Pure Divine Energy as publisher and provides Jyotsana Jain’s existing founder/trainer bio; the displayed updated date reflects this update, not a claimed original publication date.
- Configure a real HTTP 301 from `/learn/package/ricky-grandmaster-full-course/` to `/learn/package/reiki-grandmaster-full-course/` at a hosting/CDN layer that supports redirects. GitHub Pages serves static files and the deployed fallback is a zero-delay HTML refresh, not an HTTP 301. The local Node preview provides a 301; the checkout URL remains unchanged.
- Run Google Search Console URL Inspection and Rich Results Test, and measure actual mobile Core Web Vitals using field data or Lighthouse after deployment. Local markup checks do not guarantee rich results, indexing, rankings or a speed score.
- Maintain sitemap lastmod and article modified dates when meaningful page content changes. Do not advance dates for a rebuild alone.
