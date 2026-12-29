# Wrapped 2026 edit service

A small Cloudflare Worker with a D1 database. Staff edit the interactive story in the builder and send it for
approval. The approver gets an email, reviews the change, and publishes it. Story pages read the approved edits.
If this service is down, stories play with our own numbers.

- `worker.js`: the service. `../wrapped-2026/edits.js`: what can be edited and the limits, shared with the builder.
- `/admin`: everything waiting, recent decisions, and restore. It emails a sign-in link to the approver.
- A daily email goes out if an edit has waited more than 12 hours. It has a review button for every waiting edit (up to 20). Those links
  work for 7 days without signing in, so anyone the email is forwarded to can approve.
- `mail_log` records every email we try to send, for 90 days, without addresses. `/admin` lists the last 10. "Sent" means Cloudflare
  accepted it. If it still doesn't arrive, look in the approver's spam quarantine and allow the sender.
- `submissions` holds staff names and emails, so never export it into this public repo.

There is no staff sign-in. Names are typed in and not checked, which is why nothing goes live without approval.

## After changing `data.json` or `edits.js`

Run `npx wrangler deploy` in this folder too, so review pages compare against the new numbers.

## Approvers

The secret `APPROVER_EMAILS` is a comma-separated list. Each address must also be verified:

```sh
npx wrangler email routing addresses create person@example.org   # they click the link Cloudflare sends
npx wrangler secret put APPROVER_EMAILS
```

## Test

```sh
npx wrangler d1 migrations apply wrapped-edits --local
npx wrangler dev --local --port 8787 --test-scheduled --var SELF_URL:http://localhost:8787 \
  --var APPROVER_EMAILS:approver@example.org > dev.log
node smoke.mjs dev.log
```

`smoke-mail.mjs` checks failed emails and the reminder. The top of the file says how to run it.

When there is a new file in `migrations`, run `npx wrangler d1 migrations apply wrapped-edits --remote` before `npx wrangler deploy`.

## Move to another Cloudflare account

1. In the old account: `npx wrangler d1 export wrapped-edits --remote --output ../../wrapped-edits.sql` (keep it out of the repo).
2. `npx wrangler login` with the new account, then `npx wrangler d1 create wrapped-edits`. Put the new `database_id` in `wrangler.jsonc`.
3. `npx wrangler d1 execute wrapped-edits --remote --file ../../wrapped-edits.sql`
   Photos live in the KV namespace `PHOTOS`: run `npx wrangler kv namespace create PHOTOS`, put its id in `wrangler.jsonc`, and copy the approved photos across with the same keys.
4. Set `SELF_URL` in `wrangler.jsonc` to the new address, run `npx wrangler deploy`, and set up the approvers as above.
5. Put the new address in `../wrapped-2026/settings.json`, run `node build-wrapped-2026.js`, and publish.
6. Check that a story shows its approved edits, then delete the old Worker and database.
