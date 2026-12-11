import { api } from "./api";
import type { Order, OrderInput, OrderUpdate } from "../types/order";

export function getOrders(token: string, signal?: AbortSignal) {
  return api<Order[]>("/orders", token, { signal });
}

export function createOrder(token: string, order: OrderInput) {
  return api<Order>("/orders", token, { method: "POST", body: JSON.stringify(order) });
}

export function updateOrder(token: string, id: number, order: OrderUpdate) {
  return api<Order>("/orders/" + id, token, { method: "PUT", body: JSON.stringify(order) });
}

export function deleteOrder(token: string, id: number) {
  return api<void>("/orders/" + id, token, { method: "DELETE" });
}
