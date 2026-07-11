import { prisma } from "../config/db";
import { NotFoundError, ConflictError, ValidationError, ForbiddenError } from "../errors/AppError";
import { CreateOrderInput } from "./order.schemas";

// Defines which status transitions are actually legal - you can't ship
// an order that hasn't been paid, or "un-deliver" something, etc.
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export async function createOrder(userId: string, input: CreateOrderInput) {
  // Everything in here runs as a single atomic database transaction:
  // either the whole order succeeds, or nothing is written at all.
  return prisma.$transaction(async (tx) => {
    const orderItemsData: {
      productId: string;
      quantity: number;
      unitPrice: any;
    }[] = [];

    for (const item of input.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) {
        throw new NotFoundError(`Product ${item.productId}`);
      }

      // The critical line: this UPDATE only succeeds if stock is still
      // sufficient AT THE MOMENT IT RUNS, checked atomically by the
      // database itself via the WHERE clause. If two requests race for
      // the last unit, only one of these updates can match a row -
      // the other gets count: 0 and we reject that order cleanly.
      const result = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });

      if (result.count === 0) {
        throw new ConflictError(
          `Insufficient stock for "${product.name}" (requested ${item.quantity}, may have changed)`
        );
      }

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          quantity: -item.quantity,
          type: "SALE",
          reason: "Order placed",
        },
      });

      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price, // snapshot the price at time of purchase
      });
    }

    const order = await tx.order.create({
      data: {
        userId,
        status: "PENDING",
        items: { create: orderItemsData },
      },
      include: {
        items: { include: { product: { select: { id: true, name: true } } } },
      },
    });

    return order;
  });
}

export async function listOrders(userId: string, role: string) {
  // Admins see everything; customers only ever see their own orders.
  const where = role === "ADMIN" ? {} : { userId };

  return prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { id: true, name: true } } } },
    },
  });
}

export async function getOrder(orderId: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: { select: { id: true, name: true } } } },
    },
  });

  if (!order) {
    throw new NotFoundError("Order");
  }

  if (role !== "ADMIN" && order.userId !== userId) {
    throw new ForbiddenError("You don't have access to this order");
  }

  return order;
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new NotFoundError("Order");
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] || [];
  if (!allowed.includes(newStatus)) {
    throw new ValidationError(
      `Cannot transition order from ${order.status} to ${newStatus}`
    );
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus as any },
  });
}