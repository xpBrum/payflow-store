import { useEffect, useState } from "react";
import { ArrowRight, Check, ShieldCheck, LockKeyhole, FileCheck2, LoaderCircle, PackageCheck } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function money(cents) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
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
        if (!response.ok) throw new Error("Não foi possível carregar o produto.");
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
      if (!response.ok) throw new Error(body.error || "Falha ao criar pedido.");
      setOrder(body.data);

      const paymentResponse = await fetch(`${API_URL}/api/orders/${body.data.id}/payment`, { method: "POST" });
      const paymentBody = await paymentResponse.json();
      if (!paymentResponse.ok) throw new Error(paymentBody.error || "Falha ao iniciar pagamento.");
      setPayment(paymentBody.data);
    } catch (err) {
      setError(err.message || "Ocorreu um erro inesperado.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <nav className="nav wrap">
        <a className="brand" href="#"><span className="brand-icon"><ShieldCheck size={21} /></span> payflow<span>store</span></a>
        <span className="secure"><LockKeyhole size={14} /> Checkout demonstrativo</span>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <span className="eyebrow">PAYFLOW STORE · CONHECIMENTO QUE PROTEGE</span>
          <h1>Segurança da informação começa com <em>boas decisões.</em></h1>
          <p>Um kit prático para dar os primeiros passos na organização da segurança da informação da sua empresa.</p>
          <div className="trust"><span><Check size={15} /> Conteúdo prático</span><span><Check size={15} /> Acesso digital</span></div>
        </div>
        <div className="visual-card" aria-label="Ilustração de proteção digital">
          <div className="orb orb-one" /><div className="orb orb-two" />
          <div className="shield-art"><ShieldCheck size={100} strokeWidth={1.15} /></div>
          <div className="visual-caption"><span className="live-dot" /> Proteção começa aqui</div>
        </div>
      </section>

      <section className="content wrap">
        <div className="product-column">
          <span className="eyebrow">PRODUTO EM DESTAQUE</span>
          {loading ? <div className="loading"><LoaderCircle className="spin" /> Carregando produto...</div> : product ? (
            <article className="product">
              <div className="product-symbol"><FileCheck2 size={32} /></div>
              <div className="product-info">
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <ul><li>Checklist de segurança inicial</li><li>Modelo de política de segurança</li><li>Roteiro de implantação</li></ul>
              </div>
              <div className="price">{money(product.priceCents)}<small>pagamento único</small></div>
            </article>
          ) : <p className="error">{error || "Nenhum produto disponível."}</p>}
          <div className="benefits">
            <div><ShieldCheck /><b>Compra protegida</b><span>Dados tratados com cuidado.</span></div>
            <div><PackageCheck /><b>Produto digital</b><span>Material de apoio prático.</span></div>
          </div>
        </div>

        <aside className="checkout">
          {payment ? (
            <div className="result">
              <div className="result-icon"><Check size={28} /></div>
              <span className="eyebrow">PEDIDO CRIADO</span>
              <h2>Seu pedido está registrado.</h2>
              <p>O pagamento foi iniciado em modo de demonstração. Nenhuma cobrança real foi realizada.</p>
              <div className="order-number"><small>NÚMERO DO PEDIDO</small><strong>{order.id}</strong></div>
              <div className="status"><span className="pending-dot" /> Pagamento pendente · Simulação</div>
              <button className="secondary" onClick={() => { setPayment(null); setOrder(null); setCustomer({ name: "", email: "" }); }}>Voltar à loja</button>
            </div>
          ) : (
            <>
              <div className="checkout-heading"><div><span className="eyebrow">FINALIZE SEU PEDIDO</span><h2>Seus dados</h2></div><LockKeyhole size={20} /></div>
              <form onSubmit={checkout}>
                <label htmlFor="name">Nome completo</label>
                <input id="name" autoComplete="name" required minLength="2" maxLength="120" placeholder="Como podemos chamar você?" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
                <label htmlFor="email">E-mail</label>
                <input id="email" type="email" autoComplete="email" required maxLength="254" placeholder="voce@exemplo.com" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
                {error && <p className="error" role="alert">{error}</p>}
                <div className="summary"><span>Total do pedido</span><strong>{product ? money(product.priceCents) : "—"}</strong></div>
                <button className="primary" type="submit" disabled={busy || loading || !product}>{busy ? <><LoaderCircle className="spin" size={18} /> Processando...</> : <>Continuar para pagamento <ArrowRight size={18} /></>}</button>
                <p className="disclaimer"><LockKeyhole size={13} /> Ambiente demonstrativo. Não informe dados de cartão.</p>
              </form>
            </>
          )}
        </aside>
      </section>
      <footer className="footer wrap"><span>© 2026 PayFlow Store · Projeto demonstrativo</span><span>Checkout seguro por arquitetura backend</span></footer>
    </main>
  );
}