# MTA-STS policy worker

A Cloudflare Worker that serves an [MTA-STS](https://datatracker.ietf.org/doc/html/rfc8461) policy at the well-known URI for every `mta-sts.<domain>` host routed to it:

```
https://mta-sts.<your-domain>/.well-known/mta-sts.txt
```

The policy is defined statically in `src/index.ts` (currently the Lark mail servers `mx1`–`mx3.larksuite.com`, `mode: enforce`, `max_age: 2419200`). Any other path returns 404; only `GET` and `HEAD` are allowed.

## Usage

1. Edit `MX_HOSTS`, `MODE` and `MAX_AGE` in `src/index.ts`. Use `testing` mode while validating, then switch to `enforce`.
2. Add the hostnames to `routes` in `wrangler.jsonc`, keeping each group in A–Z order. Use `custom_domain` for zones on this account, or a `/*` route with `zone_name` for custom hostnames routed through another zone.
3. `npm install`, then `npm run deploy`.
4. Verify:

   ```sh
   curl https://mta-sts.<your-domain>/.well-known/mta-sts.txt
   ```

   Routes do not create DNS records. For a `zone_name` hostname, add a CNAME at that domain's DNS provider and add it under **SSL/TLS → Custom Hostnames** on the routing zone, otherwise it fails with `NXDOMAIN` or a certificate error. Run `npm run check-hosts` after deploying to find hostnames that are not working.

5. Publish the `_mta-sts.<your-domain>` TXT record (`v=STSv1; id=<new id>`), and change the `id` whenever the policy changes.

## Development

```sh
npm test            # vitest (Workers runtime)
npm run typecheck   # tsc
npm run cf-typegen  # regenerate worker-configuration.d.ts after changing wrangler.jsonc
```
