import test from "node:test";
import assert from "node:assert/strict";
import { createPaymentProvider } from "../src/payments/provider.js";

test("mock provider creates a pending simulated payment", async () => {
  const previous = process.env.PAYMENT_PROVIDER;
  process.env.PAYMENT_PROVIDER = "mock";
  try {
    const provider = createPaymentProvider();
    const result = await provider.createPayment({ orderId: "order-123", amountCents: 4990 });
    assert.equal(result.provider, "mock");
    assert.equal(result.status, "pending");
    assert.equal(result.amountCents, 4990);
    assert.match(result.instructions, /Nenhuma cobrança será realizada/);
  } finally {
    if (previous === undefined) delete process.env.PAYMENT_PROVIDER;
    else process.env.PAYMENT_PROVIDER = previous;
  }
});

test("unknown or unavailable providers fail closed", () => {
  const previous = process.env.PAYMENT_PROVIDER;
  process.env.PAYMENT_PROVIDER = "pagsmile";
  try {
    assert.throws(() => createPaymentProvider(), /ainda não está habilitado/);
  } finally {
    if (previous === undefined) delete process.env.PAYMENT_PROVIDER;
    else process.env.PAYMENT_PROVIDER = previous;
  }
});