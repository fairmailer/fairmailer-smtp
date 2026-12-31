# fairmailer-smtp

Zero-dependency local / sidecar SMTP-to-HTTP relay bridge for [FairMailer](https://fairmailer.com). Connect WordPress, Supabase self-hosted Auth, Ghost, Discourse, n8n, Laravel, Rails, Grafana, or any app that speaks standard SMTP straight to the FairMailer API (`POST /v1/emails`). See the [SMTP relay documentation](https://fairmailer.com/docs/smtp) for full reference.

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

## Documentation & Guides

- [SMTP Relay Documentation](https://fairmailer.com/docs/smtp)
- [WordPress SMTP Guide](https://fairmailer.com/guides/wordpress-smtp)
- [Supabase Custom SMTP Guide](https://fairmailer.com/guides/supabase-custom-smtp)
- [Send Email API Reference](https://fairmailer.com/docs/api/send-email)

## Transactional email API pricing

Each recipient counts toward the monthly allowance, including CC and BCC. Sends pause at the limit with **$0 automatic overage fees**. Live sending requires a verified domain and a live API key.

| API plan | Monthly price (USD) | Monthly recipients | Daily limit | Delivery logs |
| --- | ---: | ---: | --- | ---: |
| Free | $0 for 60 days from signup | 300 | 10/day | 1 day |
| Starter | $10 | 15,000 | No daily limit | 7 days |
| Growth | $39 | 120,000 | No daily limit | 14 days |
| Scale | $89 | 200,000 | Workspace limit | 30 days |
| Enterprise | [Contact us](mailto:contact@fairmailer.com) | Agreed with you | Workspace limit | 30 days |

[Compare API plans](https://fairmailer.com/email-api#pricing) or [estimate costs for a traffic spike](https://fairmailer.com/tools/email-cost-calculator). [Salesforce pricing](https://fairmailer.com/pricing) is per org.

## Scope & Compliance

- **Transactional email only:** Built for sign-in codes, receipts, password resets, and account updates — not bulk marketing blasts or cold outreach.
- **Honest compliance boundary:** FairMailer does **not** hold HIPAA BAA, PCI DSS, FINRA 4511 WORM, or SOC 2 Type II certifications today. **HECVAT 4.1.6 available on request** (contact@fairmailer.com).

## Guides

- [WordPress SMTP Guide](https://fairmailer.com/guides/wordpress-smtp) — send WordPress transactional email through FairMailer.
- [Supabase Custom SMTP Guide](https://fairmailer.com/guides/supabase-custom-smtp) — connect Supabase self-hosted Auth or SMTP-only apps to FairMailer.

## Related FairMailer Repositories & Tools

- [fairmailer/fairmailer-node](https://github.com/fairmailer/fairmailer-node) — Official Node.js & TypeScript SDK (`npm install fairmailer`) · [Docs](https://fairmailer.com/docs/sdk/node)
- [fairmailer/fairmailer-python](https://github.com/fairmailer/fairmailer-python) — Official Python SDK (`pip install fairmailer`) · [Docs](https://fairmailer.com/docs/sdk/python)
- [fairmailer/fairmailer-cli](https://github.com/fairmailer/fairmailer-cli) — Official zero-dependency Node.js CLI (`npm install -g fairmailer-cli`) · [Docs](https://fairmailer.com/docs/cli)
- [fairmailer/fairmailer-cli-rs](https://github.com/fairmailer/fairmailer-cli-rs) — Official fast native Rust CLI (`cargo install --git https://github.com/fairmailer/fairmailer-cli-rs`) · [Docs](https://fairmailer.com/docs/cli)
- [fairmailer/fairmailer-mcp](https://github.com/fairmailer/fairmailer-mcp) — Official MCP server (`npx fairmailer-mcp`) · [Docs](https://fairmailer.com/integrations/mcp)
- [fairmailer/fairmailer-smtp](https://github.com/fairmailer/fairmailer-smtp) — Local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`) · [Docs](https://fairmailer.com/docs/smtp)
- [fairmailer/fairmailer-ai-agents](https://github.com/fairmailer/fairmailer-ai-agents) — Plugins for Claude Code, Codex, and Gemini CLI + multi-language examples · [MCP Guide](https://fairmailer.com/integrations/mcp)
- [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce) — MIT-licensed Salesforce 2GP Unlocked Package (v1.7 installer `04tgK000000mj7hQAA`, flat per-org plans)
- Free no-signup tools: [DNS / SPF / DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce SPF Generator](https://fairmailer.com/tools/spf-generator) · [Email Cost Calculator](https://fairmailer.com/tools/email-cost-calculator) · [Docs](https://fairmailer.com/docs) · [Quote PDF Guide](https://fairmailer.com/integrations/salesforce/send-quote-pdf) · [MassMailer Comparison](https://fairmailer.com/compare/massmailer) · [AI Reference (`llms-full.txt`)](https://fairmailer.com/llms-full.txt) · [Atom Feed](https://fairmailer.com/feed.xml)
- Part of [Solutions for CRM](https://solutionsforcrm.com/fairmailer)

## License

MIT. See [LICENSE](LICENSE).
