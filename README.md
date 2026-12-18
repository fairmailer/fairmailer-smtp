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

## Pricing & Hard Spend Caps

FairMailer enforces hard monthly send caps with **$0 automatic overage fees** (sending pauses at your plan cap instead of generating surprise bills):

| Plan | Price | Monthly Allowance | Delivery Logs |
| --- | --- | --- | --- |
| **Free** | $0/mo | 1,000 live emails/mo (50/day after DNS verification) | 14 days |
| **Indie** | $5/mo | 15,000 emails/mo | 30 days |
| **Startup** | $10/mo | 35,000 emails/mo | 30 days |
| **Growth** | $25/mo | 80,000 emails/mo | 30 days |
| **Enterprise** | $69/mo | 200,000 emails/mo | 30 days |

## Scope & Compliance

- **Transactional email only:** Built for sign-in codes, receipts, password resets, and account updates — not bulk marketing blasts or cold outreach.
- **Honest compliance boundary:** FairMailer does **not** hold HIPAA BAA, PCI DSS, or SOC 2 Type II certifications today.

## Guides

- [Supabase Custom SMTP Guide](https://fairmailer.com/guides/supabase-custom-smtp) — connect Supabase self-hosted Auth or SMTP-only apps to FairMailer.

## Related FairMailer Repositories & Tools

- [fairmailer/fairmailer-node](https://github.com/fairmailer/fairmailer-node) — Official Node.js & TypeScript SDK (`npm install fairmailer`)
- [fairmailer/fairmailer-python](https://github.com/fairmailer/fairmailer-python) — Official Python SDK (`pip install fairmailer`)
- [fairmailer/fairmailer-mcp](https://github.com/fairmailer/fairmailer-mcp) — Official MCP server (`npx fairmailer-mcp`)
- [fairmailer/fairmailer-smtp](https://github.com/fairmailer/fairmailer-smtp) — Local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`)
- [fairmailer/fairmailer-ai-agents](https://github.com/fairmailer/fairmailer-ai-agents) — Plugins for Claude Code, Codex, and Gemini CLI + multi-language examples
- [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce) — Free open-source Salesforce 2GP Unlocked Package (`04tgK000000gbCrQAI`)
- Free no-signup tools: [DNS / SPF / DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce SPF Generator](https://fairmailer.com/tools/spf-generator) · [Docs](https://fairmailer.com/docs)

## License

MIT. See [LICENSE](LICENSE).
