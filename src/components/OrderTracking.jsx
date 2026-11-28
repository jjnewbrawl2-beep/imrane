import { useCallback, useEffect, useState } from 'react';
import { api, money } from '../lib/api.js';

const STATUS_LABELS = {
  received: 'Order received — in the queue',
  preparing: 'In the wood oven',
  ready: 'Ready',
  delivered: 'Delivered',
};

export default function OrderTracking({ initialCode }) {
  const [code, setCode] = useState(initialCode || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (value) => {
    if (!value.trim()) return;
    setBusy(true);
    setError('');
    try {
      const data = await api(`/api/orders/${encodeURIComponent(value.trim().toUpperCase())}`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      lookup(initialCode);
    }
  }, [initialCode, lookup]);

  return (
    <section id="track" className="section track-section">
      <div className="section-head">
        <p className="eyebrow">Order status</p>
        <h2 className="section-title">Track your pizza</h2>
        <p className="section-sub">Enter the code from your confirmation to see where your order is.</p>
      </div>

      <form
        className="track-form"
        onSubmit={(event) => {
          event.preventDefault();
          lookup(code);
        }}
      >
        <label className="field">
          <span>Order code</span>
          <input
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="SP-1001"
            aria-label="Order code"
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Looking…' : 'Track order'}
        </button>
      </form>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {order && (
        <div className="track-result">
          <div className="track-result-head">
            <div>
              <p className="eyebrow">Order {order.code}</p>
              <h3>{STATUS_LABELS[order.status] || order.status}</h3>
            </div>
            <span className="track-eta">~{order.readyInMinutes} min</span>
          </div>
          <ul className="confirmation-lines">
            {order.lines.map((line) => (
              <li key={`${line.itemId}-${line.sizeId || 'std'}`}>
                <span>
                  {line.qty} × {line.name}
                  {line.sizeLabel ? ` · ${line.sizeLabel}` : ''}
                </span>
                <span>{money(line.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="track-result-foot">
            <span>
              {order.fulfillment === 'delivery'
                ? `Delivering to ${order.customer.address}`
                : 'Pickup at Via Sultra 12'}
            </span>
            <strong>{money(order.total)}</strong>
          </div>
        </div>
      )}
    </section>
  );
}
