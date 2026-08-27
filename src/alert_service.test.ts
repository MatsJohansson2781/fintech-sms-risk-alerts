import test from "node:test";
import assert from "node:assert/strict";
import { shouldAlert } from "./alert_service.js";

test("high risk or high value payments enter review", () => {
  assert.equal(shouldAlert({ id: "p1", accountId: "a1", amountCents: 2500, currency: "USD", phone: "+15551234567", riskScore: 0.7 }), true);
  assert.equal(shouldAlert({ id: "p2", accountId: "a1", amountCents: 2500, currency: "USD", phone: "+15551234567", riskScore: 0.2 }), false);
});
