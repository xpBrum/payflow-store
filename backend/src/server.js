import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import { query } from "./db.js";
import { createPaymentProvider } from "./payments/provider.js";

const app = express();
const port = Number(process.env.PORT || 3001);
const paymentProvider = createPaymentProvider();

app.use(helmet());
const allowedOrigins = new Set(
  [
    process.env.FRONTEND_URL,
    ...(process.env.NODE_ENV === "production"
      ? []
      : [
          "http://localhost:5173",
          "http://localhost:5174",
          "http://localhost:5175",
        ]),
  ].filter(Boolean),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origem não permitida pelo CORS"));
    },
  }),
);
app.use(express.json({ limit: "32kb" }));

const checkoutSchema = z.object({
  productId: z.string().uuid(),
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(254),
  }),
});

app.get("/api/health", async (_req, res, next) => {
  try {
    await query("SELECT 1");
    res.json({
      status: "ok",
      service: "payflow-store-api",
      database: "connected",
      paymentProvider: paymentProvider.name,
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/products", async (_req, res, next) => {
  try {
    const result = await query(
      "SELECT id, name, description, price_cents AS \"priceCents\" FROM products WHERE active = TRUE ORDER BY created_at DESC",
    );
    res.json({ data: result.rows });
  } catch (error) {
    next(error);
  }
});

app.post("/api/orders", async (req, res, next) => {
  try {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Dados inválidos.", details: parsed.error.flatten() });
    }

    const { productId, customer } = parsed.data;
    const result = await query(
      "SELECT id, price_cents FROM products WHERE id = $1 AND active = TRUE",
      [productId],
    );
    const product = result.rows[0];
    if (!product) return res.status(404).json({ error: "Produto não encontrado." });

    const orderResult = await query(
      `INSERT INTO orders (product_id, customer_name, customer_email, amount_cents, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING id, amount_cents AS "amountCents", status, created_at AS "createdAt"`,
      [product.id, customer.name, customer.email, product.price_cents],
    );
    return res.status(201).json({ data: orderResult.rows[0] });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/orders/:id/payment", async (req, res, next) => {
  try {
    const orderResult = await query(
      'SELECT id, amount_cents AS "amountCents", status FROM orders WHERE id = $1',
      [req.params.id],
    );
    const order = orderResult.rows[0];
    if (!order) return res.status(404).json({ error: "Pedido não encontrado." });
    if (order.status !== "pending") {
      return res.status(409).json({ error: "O pedido não está disponível para pagamento." });
    }

    const payment = await paymentProvider.createPayment({
      orderId: order.id,
      amountCents: order.amountCents,
    });
    const saved = await query(
      `INSERT INTO payments (order_id, provider, provider_reference, amount_cents, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, provider, provider_reference AS "providerReference", status`,
      [order.id, payment.provider, payment.providerReference, payment.amountCents, payment.status],
    );

    res.status(201).json({
      data: { ...saved.rows[0], instructions: payment.instructions },
      notice: payment.provider === "mock" ? "SIMULAÇÃO: nenhuma cobrança real foi realizada." : undefined,
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/orders/:id", async (req, res, next) => {
  try {
    const result = await query(
      `SELECT o.id, o.customer_name AS "customerName", o.customer_email AS "customerEmail",
              o.amount_cents AS "amountCents", o.status, o.created_at AS "createdAt",
              p.status AS "paymentStatus", p.provider, p.provider_reference AS "providerReference"
       FROM orders o LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.id = $1 ORDER BY p.created_at DESC LIMIT 1`,
      [req.params.id],
    );
    if (!result.rows[0]) return res.status(404).json({ error: "Pedido não encontrado." });
    res.json({ data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error({ message: error.message, code: error.code });
  const status = error.code === "DATABASE_NOT_CONFIGURED" ? 503 : 500;
  res.status(status).json({
    error: status === 503 ? "Banco de dados não configurado." : "Erro interno do servidor.",
  });
});

app.listen(port, () => {
  console.log(`PayFlow API disponível em http://localhost:${port}`);
});
