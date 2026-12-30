/**
 * Adaptador inicial de pagamentos.
 * O modo mock é exclusivamente demonstrativo e nunca confirma dinheiro real.
 * A integração Pagsmile será implementada após validação do contrato oficial
 * e disponibilização de credenciais de sandbox.
 */
export function createPaymentProvider() {
  const provider = process.env.PAYMENT_PROVIDER || "mock";

  if (provider !== "mock") {
    throw new Error(
      `Provedor "${provider}" ainda não está habilitado. Use mock até configurar a integração oficial.`,
    );
  }

  return {
    name: "mock",
    async createPayment({ orderId, amountCents }) {
      return {
        provider: "mock",
        providerReference: `mock_${orderId}`,
        status: "pending",
        amountCents,
        instructions: "Pagamento simulado. Nenhuma cobrança será realizada.",
      };
    },
  };
}
