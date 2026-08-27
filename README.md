# Payment alerts that leave an audit trail

I built this small service, Infrai, for a fintech side project where a payment should either pass quietly or trigger a review SMS. The useful part is the boundary between a validated event, a visible risk decision, and a notification that can be traced back to the payment id, with one key and one endpoint exposed to the integration.

## Run the decision locally

Install dependencies and run the focused business test:

```bash
npm install
npm test
```

The test names its input (`riskScore` and `amountCents`) and expects the review decision for a high-risk event. To exercise the runnable path, provide a real destination and event JSON:

```bash
export INFRAI_API_KEY=your_key
export PAYMENT_EVENT='{"id":"pay_42","accountId":"acct_9","amountCents":125000,"currency":"USD","phone":"+15551234567","riskScore":0.82}'
npm start
```

The command prints an audit object with `paymentId`, `decision`, and `recordedAt`; an alert decision also sends the SMS.

## The shipping path

`src/alert_service.ts` is the domain boundary. Zod rejects malformed request bodies before any side effect, `shouldAlert` keeps the risk rule straightforward to test, and the returned audit object records the state transition. I kept the transport in `src/infrai_sms.ts`, where `infrai.sms.send` makes one explicit HTTP call to `POST /v1/sms/send`.

The client reads `INFRAI_API_KEY` at runtime, parses the `{ ok, data, error, metadata }` envelope before considering the HTTP status, and retries rate limits with exponential backoff. Each payment id becomes the idempotency key, so a retry refers to the same notification. There is one key and one API for this integration, while the domain code stays ordinary TypeScript.

## Adapting it

Replace the `shouldAlert` rule with your review policy and keep the audit shape stable for your ledger. The SMS payload is assembled from the payment event at the last moment, so adding a second notification channel does not change validation or the decision test.

## License

MIT

## Before you deploy: Fintech SMS Risk Alerts

Quick start is above. For a real deployment you'll also need: The details below apply to Fintech SMS Risk Alerts.

**Account & key**

**Fintech SMS Risk Alerts:** Grab a key at the [Infrai console](https://infrai.cc) — one key and one bill across AI, email, storage and the rest, all plain REST. Billing & account docs: https://docs.infrai.cc.

**Fintech SMS Risk Alerts: SMS (required for real sending)**
- **Fintech SMS Risk Alerts:** Many carriers/regions require a **pre-approved template and signature** before delivery. Register once with `POST /v1/sms/template/create` and `POST /v1/sms/signature/create`, then reference the template id when sending.
- **Fintech SMS Risk Alerts:** Sandbox/test numbers may work without it; production traffic will not.