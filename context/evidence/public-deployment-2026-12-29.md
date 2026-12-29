# Public deployment record (2026-12-29)

The release before this one is in
[builder-public-verification-2026-08-01.md](builder-public-verification-2026-08-01.md).

## Current public deployment

- URL: <https://ai-concept-compass.dudziak-michal.workers.dev>
- Cloudflare deployment: `5af92b96-50b7-4b7d-8e93-cdb5298a1dcd`.
- Worker version: `01a3fa30-542f-4e24-9eec-c67ba4a69ad4`, tag `8c47b51`.
- UTC timestamp: `2026-12-29T17:31:44.850963Z`.
- Source: `main` at
  [`8c47b51`](https://github.com/dudziakm/ai-concept-compass-greenfield/commit/8c47b51daa794705db6c8aabe7d5dd40ba855f28),
  built with Node 22.24.0.
- Release message: `Release 8c47b51: Astro 7 and dependency updates`.

Compared with the release `1950631`, the app moves from Astro 6 to Astro 7 and gets the dependency updates since
August. Two lines of application code changed, in `src/lib/schemas.ts` and `src/lib/supabase.ts`. There is no new
migration, and the bindings and the names of the secrets are the same.

## Checks

| When                                   | What                                                                       | Result                                                             |
| -------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Before the upload                      | CI on `8c47b51`; lint, types, unit tests and build again in a fresh clone  | Passed                                                             |
| Before the traffic, on the version URL | Eight addresses and a cross-site form post, compared with the live version | Same status codes, the cross-site post gets 403                    |
| Before the traffic, on the version URL | Home, sign-up validation, a wrong login, dashboard without a session       | Same behaviour, no console error, same screenshots                 |
| After the switch, on the public URL    | The same two sets of checks                                                | Passed, see the note below                                         |
| After the switch, on the public URL    | 60 requests for the home page                                              | All 60 from the new version                                        |
| After the switch, on the public URL    | [Hosted verification run 52575669220][run]                                 | 4 browser tests with a real login and 3 RLS tests passed, no retry |

[run]: https://github.com/dudziakm/ai-concept-compass-greenfield/actions/runs/52575669220

In the first seconds after the switch one page load got the old HTML, and its style sheet answered 404. It did not
happen again from 17:32:14 UTC on.

## Way back

No database change belongs to this release, so the release before it can take the traffic back:

```bash
npx wrangler versions deploy 8908bbab-5dfb-47e4-9edd-dc55b3fa5561@100%
```
