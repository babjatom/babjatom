# Homepage stats

This Cloudflare Worker counts the page views of `tomibabjak.dev`.
The Analytics page reads the totals from it.

- `POST /view` saves one page view. It accepts only the live site and ignores bots.
- `GET /stats?range=24h|7d|30d` answers with totals. Add `&source=GitHub`, for example, for only the visitors who came from GitHub. It never sends single visits.

The Worker saves the time, the page, the country, the browser name, phone or desktop, the site the visitor came from, and a random visitor id.
It does not save the IP address. It deletes a row after about one year.

## Cost

The Worker runs on the Cloudflare free plan.
The free plan has a daily limit of 100,000 requests and 100,000 written rows. One page view writes two rows.
At the limit the counter stops until the next day. The free plan does not charge.

## Sample data on your computer

Node 22.18 or later is necessary.

```bash
node site-stats-worker/sample-server.ts
cd tomi-playground && SITE_STATS_URL=http://localhost:8788 pnpm dev
```

Without `SITE_STATS_URL`, the local Analytics page shows the live totals.
A local page never adds a page view.

## Deploy

```bash
cd site-stats-worker
pnpm dlx wrangler d1 execute homepage-stats --remote --file schema.sql
pnpm dlx wrangler deploy
```

The tests are in `tomi-playground/tests/site-stats-worker.test.ts`.
