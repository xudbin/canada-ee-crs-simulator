# Canada Express Entry CRS Simulator

A public, Chinese-language CRS simulator for Canada Express Entry candidates.
It compares a user's estimated CRS score against recent French-language category
rounds and ordinary/general Express Entry rounds, with a focus on helping
overseas applicants understand the gap between entering the pool and receiving
an Invitation to Apply.

Live site: <https://ee.owcode.com>

## Features

- Simulates CRS factors for age, education, official languages, work experience,
  the November 2026 Labour Market Integration factor, spouse factors, transferability, French-language bonus points, sibling points,
  Canadian study, and provincial nomination.
- Includes a French-language category mode and an ordinary EE mode.
- Shows recent draw comparisons and historical annual CRS ranges.
- Uses official IRCC source links in the UI so users can verify the rules.
- Runs as a Vinext/React app and can deploy to Cloudflare Workers.

## Important Notice

This project is an informational simulator, not immigration or legal advice.
Canada's immigration rules, draw categories, and CRS cutoffs can change. Always
verify details against official IRCC and Quebec government sources before making
immigration decisions.

## Data Sources

- IRCC Express Entry rounds of invitations:
  <https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html>
- IRCC category-based selection:
  <https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html>
- IRCC CRS criteria:
  <https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html>
- IRCC CRS tool:
  <https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score.html>

The CRS engine is in `app/crs.ts`, using the November 3, 2026 grid (maximum
1,270 points). It compares the high-wage offer with the sum of qualifying
Canadian work-length and high-wage experience points, and uses the higher
amount. Select an eligible tier using the official NOC list; the simulator
does not verify work, an offer, or program eligibility.

`app/draws.generated.ts` is a snapshot of the official IRCC feed.
Refresh it with `node scripts/refresh-draws.mjs` (or give the script a local
copy of that feed). General draws exclude program-specific and category
rounds. Historical cutoffs can be based on older rules.

## Local Development

Requirements:

- Node.js `>=22.13.0`

Install and run:

```bash
npm install
npm run dev
```

Validate:

```bash
npm test
npm run lint
npm run build
```

## Cloudflare Deployment

This repo includes `wrangler.jsonc` for Cloudflare Workers deployment. The
custom domain route is public configuration, but Cloudflare API tokens and
account secrets must be supplied outside the repository.

```bash
npm run deploy:cloudflare
```

## License

MIT
