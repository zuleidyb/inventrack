import { Request, Response } from "express";
import * as orderService from "../services/order.service";

export async function createOrderHandler(req: Request, res: Response) {
  const order = await orderService.createOrder(req.user!.id, req.body);
  res.status(201).json({ order });
}

export async function listOrdersHandler(req: Request, res: Response) {
  const orders = await orderService.listOrders(req.user!.id, req.user!.role);
  res.status(200).json({ orders });
}

export async function getOrderHandler(req: Request, res: Response) {
  const order = await orderService.getOrder(req.params.id, req.user!.id, req.user!.role);
  res.status(200).json({ order });
}

export async function updateOrderStatusHandler(req: Request, res: Response) {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  res.status(200).json({ order });
}