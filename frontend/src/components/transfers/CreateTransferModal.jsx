import { useEffect, useState } from 'react';
import { Button, Modal } from '../common';

const URGENCY_OPTIONS = [
  { value: 'CRITICAL', label: 'Critical — Stockout imminent (< 24h)' },
  { value: 'HIGH', label: 'High — Below safety stock buffer' },
  { value: 'MEDIUM', label: 'Medium — Planned replenishment' },
  { value: 'LOW', label: 'Low — Routine balancing' },
];

export function CreateTransferModal({
  open,
  onClose,
  products = [],
  warehouses = [],
  onSubmit,
  submitting = false,
}) {
  const [form, setForm] = useState({
    productId: '',
    destinationWarehouseId: '',
    requiredQuantity: '',
    urgency: 'HIGH',
    reason: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm({
        productId: products[0]?.id || '',
        destinationWarehouseId: warehouses.find((w) => w.tier === 1)?.id || warehouses[0]?.id || '',
        requiredQuantity: '',
        urgency: 'HIGH',
        reason: '',
      });
      setErrors({});
    }
  }, [open, products, warehouses]);

  const validate = () => {
    const next = {};
    if (!form.productId) next.productId = 'Please select a product.';
    if (!form.destinationWarehouseId) next.destinationWarehouseId = 'Please select a destination warehouse.';
    const qty = Number(form.requiredQuantity);
    if (!form.requiredQuantity || !Number.isFinite(qty) || qty <= 0 || !Number.isInteger(qty)) {
      next.requiredQuantity = 'Enter a valid whole number quantity greater than 0.';
    } else if (qty > 10000) {
      next.requiredQuantity = 'Quantity cannot exceed 10,000 units per request.';
    }
    if (!form.urgency) next.urgency = 'Please select an urgency level.';
    if (!form.reason.trim() || form.reason.trim().length < 10) {
      next.reason = 'Provide a clear operational reason (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({
      productId: form.productId,
      destinationWarehouseId: form.destinationWarehouseId,
      requiredQuantity: Number(form.requiredQuantity),
      urgency: form.urgency,
      reason: form.reason.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Transfer Request"
      subtitle="Submit a stock replenishment request into the E4 redistribution workflow."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" loading={submitting} onClick={handleSubmit}>
            Submit Request
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="trf-product" className="block text-xs font-medium text-slate-700 mb-1">
            Product <span className="text-rose-500">*</span>
          </label>
          <select
            id="trf-product"
            value={form.productId}
            onChange={(e) => setForm((p) => ({ ...p, productId: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">Select product...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>
          {errors.productId && <p className="text-[11px] text-rose-600 mt-1">{errors.productId}</p>}
        </div>

        <div>
          <label htmlFor="trf-dest" className="block text-xs font-medium text-slate-700 mb-1">
            Destination Warehouse <span className="text-rose-500">*</span>
          </label>
          <select
            id="trf-dest"
            value={form.destinationWarehouseId}
            onChange={(e) => setForm((p) => ({ ...p, destinationWarehouseId: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">Select destination...</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.id})
              </option>
            ))}
          </select>
          {errors.destinationWarehouseId && (
            <p className="text-[11px] text-rose-600 mt-1">{errors.destinationWarehouseId}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="trf-qty" className="block text-xs font-medium text-slate-700 mb-1">
              Required Quantity <span className="text-rose-500">*</span>
            </label>
            <input
              id="trf-qty"
              type="number"
              min="1"
              step="1"
              value={form.requiredQuantity}
              onChange={(e) => setForm((p) => ({ ...p, requiredQuantity: e.target.value }))}
              placeholder="e.g. 120"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            {errors.requiredQuantity && (
              <p className="text-[11px] text-rose-600 mt-1">{errors.requiredQuantity}</p>
            )}
          </div>

          <div>
            <label htmlFor="trf-urgency" className="block text-xs font-medium text-slate-700 mb-1">
              Urgency <span className="text-rose-500">*</span>
            </label>
            <select
              id="trf-urgency"
              value={form.urgency}
              onChange={(e) => setForm((p) => ({ ...p, urgency: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {URGENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.urgency && <p className="text-[11px] text-rose-600 mt-1">{errors.urgency}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="trf-reason" className="block text-xs font-medium text-slate-700 mb-1">
            Request Reason <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="trf-reason"
            rows={3}
            value={form.reason}
            onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
            placeholder="Describe DOI breach, demand spike, or operational need..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
          {errors.reason && <p className="text-[11px] text-rose-600 mt-1">{errors.reason}</p>}
        </div>
      </form>
    </Modal>
  );
}
