# Public deployment record (2026-12-29)

Two releases on one day. The release before them is in
[builder-public-verification-2026-08-01.md](builder-public-verification-2026-08-01.md).

## Current public deployment

- URL: <https://ai-concept-compass.dudziak-michal.workers.dev>
- Cloudflare deployment: `a82da5ef-be69-4d94-b0d3-6babc10e7b66`.
- Worker version: `cc3efe39-c54b-477c-ba26-f80e302d1665`, tag `5858170`.
- UTC timestamp: `2026-12-29T18:50:54.495763Z`.
- Source: `main` at
  [`5858170`](https://github.com/dudziakm/ai-concept-compass-greenfield/commit/585817038eee5676f1ff501e5e3fe97c18c1021c),
  built with Node 22.24.0.
- Release message: `Release 5858170: security headers and a CSP`.

This release adds the security headers and the Content-Security-Policy of
[#131](https://github.com/dudziakm/ai-concept-compass-greenfield/pull/131).
There is no new migration, and the bindings and the names of the secrets are the same.

## First release of the day

- Cloudflare deployment: `5af92b96-50b7-4b7d-8e93-cdb5298a1dcd`, `2026-12-29T17:31:44.850963Z`.
- Worker version: `01a3fa30-542f-4e24-9eec-c67ba4a69ad4`, tag `8c47b51`.
- Source: `main` at
  [`8c47b51`](https://github.com/dudziakm/ai-concept-compass-greenfield/commit/8c47b51daa794705db6c8aabe7d5dd40ba855f28).

Compared with the release `1950631` of 2026-08-01, it moved the app from Astro 6 to Astro 7 and brought the dependency
updates since then. Two lines of application code changed, in `src/lib/schemas.ts` and `src/lib/supabase.ts`.

## Checks

| Release   | When                                   | What                                                                                                                      | Result                                                   |
| --------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `8c47b51` | Before the traffic, on the version URL | Eight addresses, a cross-site form post, public pages in a browser                                                        | Same as the version before, the cross-site post gets 403 |
| `8c47b51` | After the switch, on the public URL    | [Hosted verification run 52575669220](https://github.com/dudziakm/ai-concept-compass-greenfield/actions/runs/52575669220) | 4 browser tests with a real login and 3 RLS tests passed |
| `5858170` | Before the traffic, on the version URL | Security headers, public pages in a browser                                                                               | Headers present, the CSP blocks nothing                  |
| `5858170` | Before the traffic, on the version URL | [Hosted verification run 52588776801](https://github.com/dudziakm/ai-concept-compass-greenfield/actions/runs/52588776801) | 6 browser tests with a real login and 3 RLS tests passed |
| `5858170` | After the switch, on the public URL    | [Hosted verification run 52590054820](https://github.com/dudziakm/ai-concept-compass-greenfield/actions/runs/52590054820) | 6 browser tests with a real login and 3 RLS tests passed |

In the first seconds after a switch an answer can still come from the version before. After the first switch one page
load mixed the old HTML with the new files, and 8 seconds after the second one a page still had no security headers.
Later samples, 60 requests at 17:32 UTC and 80 at 18:51 UTC, came only from the new version.

The run before the traffic used a temporary branch in which `E2E_BASE_URL` of `hosted-verification.yml` pointed to the
version URL. The branch is deleted.

## Way back

No database change belongs to these releases, so an earlier version can take the traffic back:

```bash
npx wrangler versions deploy 01a3fa30-542f-4e24-9eec-c67ba4a69ad4@100%
```
