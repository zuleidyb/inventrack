import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../app";
import { prisma } from "../config/db";

describe("Order API - stock integrity", () => {
  let customerToken: string;
  let categoryId: string;
  let productId: string;
  const testEmail = `order-test-${Date.now()}@inventrack.dev`;

  beforeAll(async () => {
    // Set up a fresh customer, category, and low-stock product for this suite
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Order Test User",
      email: testEmail,
      password: "password123",
    });
    customerToken = registerRes.body.token;

    const category = await prisma.category.create({
      data: { name: `Test Category ${Date.now()}` },
    });
    categoryId = category.id;

    const product = await prisma.product.create({
      data: {
        name: "Limited Stock Item",
        price: 10,
        stock: 5, // deliberately low, so we can test running out
        categoryId,
      },
    });
    productId = product.id;
  });

  afterAll(async () => {
    await prisma.orderItem.deleteMany({ where: { productId } });
    await prisma.order.deleteMany({ where: { user: { email: testEmail } } });
    await prisma.stockMovement.deleteMany({ where: { productId } });
    await prisma.product.delete({ where: { id: productId } });
    await prisma.category.delete({ where: { id: categoryId } });
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  it("creates an order and decrements stock", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ items: [{ productId, quantity: 2 }] });

    expect(res.status).toBe(201);
    expect(res.body.order.status).toBe("PENDING");

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product!.stock).toBe(3); // 5 - 2
  });

  it("rejects an order that exceeds remaining stock", async () => {
    const res = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ items: [{ productId, quantity: 100 }] });

    expect(res.status).toBe(409);

    // Confirm stock was NOT touched by the failed order (transaction rolled back)
    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product!.stock).toBe(3);
  });

  it("prevents overselling under concurrent requests", async () => {
    // Stock is at 3. Fire 5 simultaneous orders for 1 unit each.
    // At most 3 can succeed - this is the actual race-condition test.
    const requests = Array.from({ length: 5 }, () =>
      request(app)
        .post("/api/orders")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({ items: [{ productId, quantity: 1 }] })
    );

    const results = await Promise.all(requests);
    const succeeded = results.filter((r) => r.status === 201);
    const failed = results.filter((r) => r.status === 409);

    expect(succeeded.length).toBe(3);
    expect(failed.length).toBe(2);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product!.stock).toBe(0); // exactly zero, never negative
  });
});