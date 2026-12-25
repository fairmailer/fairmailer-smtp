# fairmailer-smtp

Zero-dependency local / sidecar SMTP-to-HTTP relay bridge for [FairMailer](https://fairmailer.com). Connect WordPress, Supabase self-hosted Auth, Ghost, Discourse, n8n, Laravel, Rails, Grafana, or any app that speaks standard SMTP straight to the FairMailer API (`POST /v1/emails`).

## Quickstart

```sh
FAIRMAILER_API_KEY=ce_live_... npx fairmailer-smtp
```

By default it listens on `127.0.0.1:2525` and forwards to `https://fairmailer.com/v1/emails`.

Point your app's SMTP settings to:
- **Host:** `127.0.0.1` (or sidecar container name)
- **Port:** `2525`
- **Username:** `fairmailer` (any non-empty string)
- **Password:** your FairMailer API key (`ce_live_...` or `ce_test_...`)
- **Encryption:** None (localhost / private container network)

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `SMTP_HOST` | `127.0.0.1` | Bind address |
| `SMTP_PORT` | `2525` | Listening TCP port |
| `FAIRMAILER_API` | `https://fairmailer.com` | FairMailer API origin |
| `FAIRMAILER_API_KEY` | *(optional)* | Default key if client does not send `AUTH PLAIN`/`AUTH LOGIN` |

## Transactional email API pricing

Each recipient counts toward the monthly allowance, including CC and BCC. Sends pause at the limit with **$0 automatic overage fees**. Live sending requires a verified domain and a live API key.

| API plan | Monthly price (USD) | Monthly recipients | Delivery logs |
| --- | ---: | ---: | ---: |
| Free | $0 for 60 days from signup | 3,000 (up to 100/day) | 1 day |
| Starter | $15 | 50,000 | 7 days |
| Growth | $39 | 150,000 | 14 days |
| Scale | $89 | 300,000 | 30 days |

[Compare API plans](https://fairmailer.com/email-api#pricing) or [estimate costs for a traffic spike](https://fairmailer.com/tools/email-cost-calculator). [Salesforce pricing](https://fairmailer.com/pricing) is per org.

## Scope & Compliance

- **Transactional email only:** Built for sign-in codes, receipts, password resets, and account updates — not bulk marketing blasts or cold outreach.
- **Honest compliance boundary:** FairMailer does **not** hold HIPAA BAA, PCI DSS, FINRA 4511 WORM, HECVAT, or SOC 2 Type II certifications today.

## Guides

- [Supabase Custom SMTP Guide](https://fairmailer.com/guides/supabase-custom-smtp) — connect Supabase self-hosted Auth or SMTP-only apps to FairMailer.

## Related FairMailer Repositories & Tools

- [fairmailer/fairmailer-node](https://github.com/fairmailer/fairmailer-node) — Official Node.js & TypeScript SDK (`npm install fairmailer`)
- [fairmailer/fairmailer-python](https://github.com/fairmailer/fairmailer-python) — Official Python SDK (`pip install fairmailer`)
- [fairmailer/fairmailer-mcp](https://github.com/fairmailer/fairmailer-mcp) — Official MCP server (`npx fairmailer-mcp`)
- [fairmailer/fairmailer-smtp](https://github.com/fairmailer/fairmailer-smtp) — Local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`)
- [fairmailer/fairmailer-ai-agents](https://github.com/fairmailer/fairmailer-ai-agents) — Plugins for Claude Code, Codex, and Gemini CLI + multi-language examples
- [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce) — MIT-licensed Salesforce 2GP Unlocked Package (v1.5 installer `04tgK000000jjFVQAY`, flat per-org plans)
- Free no-signup tools: [DNS / SPF / DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce SPF Generator](https://fairmailer.com/tools/spf-generator) · [Email Cost Calculator](https://fairmailer.com/tools/email-cost-calculator) · [Docs](https://fairmailer.com/docs) · [Quote PDF Guide](https://fairmailer.com/integrations/salesforce/send-quote-pdf) · [MassMailer Comparison](https://fairmailer.com/compare/massmailer) · [AI Reference (`llms-full.txt`)](https://fairmailer.com/llms-full.txt) · [Atom Feed](https://fairmailer.com/feed.xml)
- Part of [Solutions for CRM](https://solutionsforcrm.com/fairmailer)

## License

MIT. See [LICENSE](LICENSE).
