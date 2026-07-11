import { Router } from "express";
import {
  createOrderHandler,
  listOrdersHandler,
  getOrderHandler,
  updateOrderStatusHandler,
} from "../controllers/order.controller";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import { createOrderSchema, updateOrderStatusSchema } from "../services/order.schemas";

const router = Router();

// Every order route requires authentication
router.use(requireAuth);

router.post("/", validate(createOrderSchema), asyncHandler(createOrderHandler));
router.get("/", asyncHandler(listOrdersHandler));
router.get("/:id", asyncHandler(getOrderHandler));

// Only admins can move an order's status forward
router.patch(
  "/:id/status",
  requireRole("ADMIN"),
  validate(updateOrderStatusSchema),
  asyncHandler(updateOrderStatusHandler)
);

export default router;