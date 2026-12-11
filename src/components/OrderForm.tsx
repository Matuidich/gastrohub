import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Order, OrderInput } from "../types/order";
import type { Recipe } from "../types/recipe";
import { errorMessage } from "../services/api";
import { formatPrice } from "../services/format";

interface Line {
  key: number;
  dishId: number;
  quantity: string;
}

interface Props {
  order?: Order;
  recipes: Recipe[];
  onSave: (input: OrderInput) => Promise<void>;
  onCancel: () => void;
}

export default function OrderForm({ order, recipes, onSave, onCancel }: Props) {
  const [lines, setLines] = useState<Line[]>(() => order
    ? order.items.map((item, key) => ({ key, dishId: item.dishId, quantity: String(item.quantity) }))
    : [{ key: 0, dishId: 0, quantity: "1" }]);
  const nextKey = useRef(order?.items.length ?? 1);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = new Set(lines.map((line) => line.dishId));
  const totalCents = lines.reduce((sum, line) => {
    const price = order?.items.find(({ dishId }) => dishId === line.dishId)?.unitPrice
      ?? recipes.find(({ id }) => id === line.dishId)?.price ?? 0;
    return sum + Math.round(price * 100) * Number(line.quantity || 0);
  }, 0);

  function updateLine(key: number, change: Partial<Line>) {
    setLines((previous) => previous.map((line) => line.key === key ? { ...line, ...change } : line));
  }

  function addLine() {
    const key = nextKey.current++;
    setLines((previous) => [...previous, { key, dishId: 0, quantity: "1" }]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const items = lines.map(({ dishId, quantity }) => ({ dishId, quantity: Number(quantity) }));
    if (items.some(({ dishId, quantity }) => !dishId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)) {
      setError("Selecciona un plato y una cantidad de 1 a 99 en cada línea.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ tableNumber: Number(form.get("tableNumber")), items });
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel form-stack edit-form" onSubmit={submit}>
      <h2>{order ? "Editar pedido #" + order.id : "Nuevo pedido"}</h2>
      <fieldset className="form-stack" disabled={saving}>
        <label className="table-number">Número de mesa
          <input name="tableNumber" type="number" min="1" max="999" step="1" defaultValue={order?.tableNumber} required autoFocus />
        </label>
        {lines.map((line, index) => (
          <div className="order-form-row" key={line.key}>
            <label>Plato {index + 1}
              <select required value={line.dishId || ""} onChange={(event) => updateLine(line.key, { dishId: Number(event.target.value) })}>
                <option value="">Selecciona un plato</option>
                {recipes.filter(({ id, available }) => id === line.dishId || (available && !selected.has(id)))
                  .map(({ id, name, available }) => <option key={id} value={id}>{name}{available ? "" : " (agotado)"}</option>)}
              </select>
            </label>
            <label>Cantidad <span className="visually-hidden">del plato {index + 1}</span>
              <input type="number" min="1" max="99" step="1" value={line.quantity} required
                onChange={(event) => updateLine(line.key, { quantity: event.target.value })} />
            </label>
            <button type="button" className="button secondary small" aria-label={"Quitar plato " + (index + 1)}
              disabled={lines.length === 1} onClick={() => setLines((previous) => previous.filter(({ key }) => key !== line.key))}>Quitar</button>
          </div>
        ))}
        <div className="section-heading order-form-total">
          <button type="button" className="button secondary" onClick={addLine} disabled={lines.length >= 30 || !recipes.some(({ id, available }) => available && !selected.has(id))}>
            Añadir plato
          </button>
          <p>Total estimado <strong>{formatPrice(totalCents / 100)}</strong></p>
        </div>
      </fieldset>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onCancel} disabled={saving}>Cancelar</button>
        <button type="submit" className="button primary" disabled={saving}>{saving ? "Guardando…" : "Guardar pedido"}</button>
      </div>
    </form>
  );
}
