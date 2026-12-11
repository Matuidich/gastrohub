import { useState } from "react";
import AdminNav from "../components/AdminNav";
import OrderForm from "../components/OrderForm";
import StateNotice from "../components/StateNotice";
import { useAuth } from "../context/useAuth";
import { useResource } from "../context/useResource";
import { errorMessage } from "../services/api";
import { formatPrice } from "../services/format";
import { createOrder, deleteOrder, getOrders, updateOrder } from "../services/orderService";
import { getRecipes } from "../services/recipeService";
import { orderLabels, orderTransitions } from "../types/order";
import type { Order, OrderInput, OrderStatus } from "../types/order";

const orderDate = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/La_Paz" });

function getOrderWorkspace(token: string, signal: AbortSignal) {
  return Promise.all([getOrders(token, signal), getRecipes(token, signal)]);
}

export default function OrdersPage() {
  const { token, user } = useAuth();
  const admin = user?.role === "admin";
  const workspace = useResource(token, getOrderWorkspace);
  const [editing, setEditing] = useState<Order | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [orders, recipes] = workspace.data ?? [[], []];
  const visible = orders.filter((order) => !filter || filter === order.status);

  function openForm(order: Order | "new") {
    setEditing(order);
    setNotice("");
    setActionError("");
  }

  function storeOrder(order: Order) {
    workspace.setData((data) => data && [
      [order, ...data[0].filter(({ id }) => id !== order.id)].sort((a, b) => b.id - a.id),
      data[1],
    ]);
  }

  async function save(input: OrderInput) {
    const order = editing && editing !== "new" ? editing : undefined;
    const saved = order ? await updateOrder(token, order.id, { ...input, status: "pending" }) : await createOrder(token, input);
    storeOrder(saved);
    setEditing(null);
    setFilter("");
    setNotice(order ? "Pedido actualizado." : "Pedido registrado.");
  }

  async function changeStatus(order: Order, status: OrderStatus) {
    if (status === "cancelled" && !window.confirm("¿Cancelar el pedido #" + order.id + "?")) return;
    setBusy(true);
    setNotice("");
    setActionError("");
    try {
      storeOrder(await updateOrder(token, order.id, { status }));
      setNotice("Estado del pedido #" + order.id + " actualizado.");
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove(order: Order) {
    if (!window.confirm("¿Eliminar el pedido #" + order.id + " y su detalle?")) return;
    setBusy(true);
    setNotice("");
    setActionError("");
    try {
      await deleteOrder(token, order.id);
      workspace.setData((data) => data && [data[0].filter(({ id }) => id !== order.id), data[1]]);
      setNotice("Pedido eliminado.");
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="contenido" className="shell page" tabIndex={-1}>
      {admin && <AdminNav />}
      <div className="section-heading page-heading">
        <div><h1>Pedidos</h1><p>{admin ? "Registra pedidos y actualiza el estado de cada mesa." : "Consulta el estado y el detalle de los pedidos por mesa."}</p></div>
        {admin && workspace.data && (
          <button className="button primary" disabled={!!editing || busy || !recipes.some(({ available }) => available)} onClick={() => openForm("new")}>Nuevo pedido</button>
        )}
      </div>
      <StateNotice loading={workspace.loading} error={workspace.error} onRetry={workspace.retry} loadingText="Cargando pedidos…" />
      {notice && <p className="notice notice-success" role="status">{notice}</p>}
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      {admin && workspace.data && !recipes.some(({ available }) => available) &&
        <p className="notice">Habilita algún plato en la carta para registrar un pedido.</p>}
      {admin && editing && <OrderForm key={editing === "new" ? "new" : editing.id}
        order={editing === "new" ? undefined : editing} recipes={recipes} onSave={save} onCancel={() => setEditing(null)} />}
      {workspace.data && (
        <>
          <label className="status-filter">Estado
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="">Todos los estados</option>
              {Object.entries(orderLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {visible.length ? (
            <div className="order-list">
              {visible.map((order) => (
                <article className="panel order-card" key={order.id}>
                  <header className="section-heading">
                    <div>
                      <h2>Pedido #{order.id} · Mesa {order.tableNumber}</h2>
                      <time dateTime={order.createdAt}>{orderDate.format(new Date(order.createdAt))}</time>
                    </div>
                    <span className={"tag " + order.status}>{orderLabels[order.status]}</span>
                  </header>
                  <ul className="order-items">
                    {order.items.map((item) => (
                      <li key={item.dishId}>
                        <span>{item.quantity} × {item.dishName} <small>({formatPrice(item.unitPrice)} c/u)</small></span>
                        <strong>{formatPrice(item.subtotal)}</strong>
                      </li>
                    ))}
                  </ul>
                  <p className="order-total">Total <strong>{formatPrice(order.total)}</strong></p>
                  {admin && (
                    <div className="table-actions">
                      {order.status === "pending" && <button className="button secondary small" disabled={!!editing || busy}
                        aria-label={"Editar pedido " + order.id} onClick={() => openForm(order)}>Editar pedido</button>}
                      {orderTransitions[order.status].map((status) => (
                        <button key={status} className="button secondary small" disabled={!!editing || busy}
                          aria-label={"Marcar pedido " + order.id + " como " + orderLabels[status].toLowerCase()}
                          onClick={() => void changeStatus(order, status)}>{orderLabels[status]}</button>
                      ))}
                      <button className="button danger small" disabled={!!editing || busy} aria-label={"Eliminar pedido " + order.id}
                        onClick={() => void remove(order)}>Eliminar</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : <p className="notice">No hay pedidos con este filtro.</p>}
        </>
      )}
    </main>
  );
}
