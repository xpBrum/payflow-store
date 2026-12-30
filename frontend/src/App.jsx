
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  LockKeyhole,
  FileText,
  Package,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function money(cents) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export default function App() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [customer, setCustomer] = useState({ name: "", email: "" });
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Não foi possível carregar o produto.");
        }
        return response.json();
      })
      .then((body) => setProduct(body.data?.[0] || null))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function checkout(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, customer }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || "Falha ao criar pedido.");
      }

      setOrder(body.data);

      const paymentResponse = await fetch(
        `${API_URL}/api/orders/${body.data.id}/payment`,
        { method: "POST" }
      );

      const paymentBody = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentBody.error || "Falha ao iniciar pagamento.");
      }

      setPayment(paymentBody.data);
    } catch (err) {
      setError(err.message || "Ocorreu um erro inesperado.");
    } finally {
      setBusy(false);
    }
  }

  function resetStore() {
    setPayment(null);
    setOrder(null);
    setCustomer({ name: "", email: "" });
    setError("");
  }

  return (
    <main className="site">
      <header className="header">
        <a className="brand" href="#" aria-label="PayFlow Store">
          payflow<span>store</span>
          <span className="brand-dot">.</span>
        </a>

        <div className="header-right">
          <span className="demo-label">
            <span className="demo-dot" />
            Ambiente demonstrativo
          </span>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">PAYFLOW STORE / SEGURANÇA DIGITAL</span>

          <h1>
            Proteja sua empresa.
            <br />
            <span>Comece pelo essencial.</span>
          </h1>

          <p>
            Materiais práticos para ajudar sua empresa a organizar
            os primeiros passos em segurança da informação.
          </p>

          <a className="hero-link" href="#produto">
            Conheça o material <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="hero-visual">
          <img
            src="/images/security-workspace.svg"
            alt="Notebook com painel de proteção digital, checklist e materiais de segurança da informação"
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="main-content" id="produto">
        <div className="product-area">
          <div className="section-heading">
            <span className="eyebrow">01 — PRODUTO</span>
            <h2>Feito para sair do papel.</h2>
            <p>
              Um ponto de partida objetivo para estruturar
              a segurança da informação no seu negócio.
            </p>
          </div>

          {loading ? (
            <div className="loading">
              <LoaderCircle className="spin" size={20} />
              Carregando produto...
            </div>
          ) : product ? (
            <article className="product-card">
              <div className="product-top">
                <div className="product-icon">
                  <FileText size={25} strokeWidth={1.7} />
                </div>
                <span className="product-tag">MATERIAL DIGITAL</span>
              </div>

              <img
                className="product-cover"
                src="/images/security-kit-cover.svg"
                alt="Capa do Kit de Segurança Corporativa Starter"
                loading="lazy"
              />

              <div className="product-details">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
              </div>

              <div className="product-includes">
                <span>O que está incluído</span>
                <ul>
                  <li><Check size={16} /> Checklist de segurança inicial</li>
                  <li><Check size={16} /> Modelo de política de segurança</li>
                  <li><Check size={16} /> Roteiro de implantação</li>
                </ul>
              </div>

              <div className="product-bottom">
                <div>
                  <span className="price-label">Investimento</span>
                  <strong className="price">{money(product.priceCents)}</strong>
                  <span className="price-note">Pagamento único</span>
                </div>
                <a className="text-link" href="#checkout">
                  Quero adquirir <ArrowUpRight size={17} />
                </a>
              </div>
            </article>
          ) : (
            <p className="error">
              {error || "Nenhum produto disponível no momento."}
            </p>
          )}

          <div className="product-note">
            <Package size={19} strokeWidth={1.6} />
            <p>
              <strong>Produto digital.</strong>
              <br />
              Conteúdo de apoio para aplicação na sua empresa.
            </p>
          </div>
        </div>

        <aside className="checkout-area" id="checkout">
          {payment ? (
            <div className="success-panel">
              <div className="success-icon">
                <Check size={25} />
              </div>

              <span className="eyebrow">02 — CONFIRMAÇÃO</span>
              <h2>Pedido registrado.</h2>
              <p>
                Seu pedido foi criado e o pagamento foi iniciado
                em modo de demonstração.
              </p>

              <div className="order-info">
                <span>NÚMERO DO PEDIDO</span>
                <strong>{order.id}</strong>
              </div>

              <div className="payment-status">
                <span className="status-dot" />
                Pagamento pendente · Simulação
              </div>

              <p className="demo-warning">
                Nenhuma cobrança real foi realizada.
              </p>

              <button className="secondary-button" onClick={resetStore}>
                Voltar à loja <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            <div className="checkout-panel">
              <div className="checkout-heading">
                <span className="eyebrow">02 — CHECKOUT</span>
                <LockKeyhole size={18} />
              </div>

              <h2>Vamos finalizar?</h2>
              <p className="checkout-intro">
                Preencha seus dados para registrar o pedido.
              </p>

              <form onSubmit={checkout}>
                <div className="field">
                  <label htmlFor="name">Nome completo</label>
                  <input
                    id="name"
                    autoComplete="name"
                    required
                    minLength="2"
                    maxLength="120"
                    placeholder="Seu nome"
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label htmlFor="email">E-mail</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength="254"
                    placeholder="voce@exemplo.com"
                    value={customer.email}
                    onChange={(e) =>
                      setCustomer({ ...customer, email: e.target.value })
                    }
                  />
                </div>

                {error && (
                  <p className="error" role="alert">{error}</p>
                )}

                <div className="checkout-total">
                  <span>Total</span>
                  <strong>
                    {product ? money(product.priceCents) : "—"}
                  </strong>
                </div>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={busy || loading || !product}
                >
                  {busy ? (
                    <>
                      <LoaderCircle className="spin" size={18} />
                      Processando...
                    </>
                  ) : (
                    <>
                      Continuar <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <p className="checkout-disclaimer">
                  <LockKeyhole size={13} />
                  Checkout demonstrativo. Não informe dados de cartão.
                </p>
              </form>
            </div>
          )}
        </aside>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#">
          payflow<span>store</span><span className="brand-dot">.</span>
        </a>

        <span>© 2026 PayFlow Store</span>
        <span>Projeto demonstrativo</span>
      </footer>
    </main>
  );
}
