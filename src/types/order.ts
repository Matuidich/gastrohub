export type OrderStatus = "pending" | "preparing" | "delivered" | "cancelled";

export interface OrderItemInput {
  dishId: number;
  quantity: number;
}

export interface OrderItem extends OrderItemInput {
  dishName: string;
  unitPrice: number;
  subtotal: number;
}

export interface OrderInput {
  tableNumber: number;
  items: OrderItemInput[];
}

export interface OrderUpdate extends Partial<OrderInput> {
  status: OrderStatus;
}

export interface Order {
  id: number;
  tableNumber: number;
  status: OrderStatus;
  createdAt: string;
  total: number;
  items: OrderItem[];
}

export const orderLabels: Record<OrderStatus, string> = {
  pending: "Pendiente",
  preparing: "En preparación",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const orderTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["preparing", "cancelled"],
  preparing: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};
