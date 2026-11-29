# Username Check HTTP API

Base URL: `https://igusernamechecker.com`. Every request needs `Authorization: Bearer <key>`. Create a key in [API settings](https://igusernamechecker.com/settings/apikeys). Live requests draw on the account’s [prepaid API checks](https://igusernamechecker.com/pricing/#api-packs). The website’s free web allowance is separate.

## Create a lookup

Send `POST /api/v1/check` with `Content-Type: application/json`. Supply 1–25 individual usernames in the array. Choose a fresh UUID v4 before the request and retain it for recovery. Example body:

```json
{"requestId":"99e1f9ce-07b0-4964-babb-1309ac739000","usernames":["mira.studio"]}
```

A successful response wraps the job in `{"code":0,"message":"ok","data":...}`. The job includes `requestId`, `state`, `createdAt`, `rows` and a human-readable `message`. States are `submitting`, `running`, `complete` and `unknown`. A completed job can still contain uncertain rows.

| Row status | Meaning |
| --- | --- |
| `found` | A public profile was observed. |
| `not_found` | No public profile was observed. Confirm registration in Instagram. |
| `invalid` | The format failed review. |
| `pending` / `not_checked` | The row is waiting or has had no live lookup. |
| `unknown` / `rate_limited` | No definitive answer. Preserve this uncertainty. |

Rows contain `username`, `status`, `source`, `reason` and `checkedAt`. A missing supplier timestamp may leave `checkedAt` empty. Each valid, unique name sent for live checking reserves a check. The service restores affected paid checks for inconclusive results and can report `paidCreditsRestored` on the job.

## Recover or read a job

Send `GET /api/v1/check/{requestId}` using the same account’s API key. While a job is active, wait a few seconds before the next status request. If the POST connection drops, look up the original ID first. A fresh POST with a new ID can start a second paid job.

| HTTP response | Action |
| --- | --- |
| 400 / 413 / 415 | Check the input array, JSON encoding and content type. |
| 401 | Check the API key. |
| 404 | Check the request ID and account used to create it. |
| 409 | Check the conflict message, including whether the ID already belongs to another list. |
| 429 / 503 | Read the service message. A 429 can indicate a rate limit, insufficient API credits, or exhausted capacity. Check the original ID if submission was uncertain. |

See the [website API guide](https://igusernamechecker.com/instagram-username-checker-api/) for plan details and examples.
