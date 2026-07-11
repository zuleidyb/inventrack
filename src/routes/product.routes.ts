import { Router } from "express";
import {
  listProductsHandler,
  getProductHandler,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
} from "../controllers/product.controller";
import { validate } from "../middleware/validate";
import { validateQuery } from "../middleware/validateQuery";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} from "../services/product.schemas";

const router = Router();

router.get("/", validateQuery(listProductsQuerySchema), asyncHandler(listProductsHandler));
router.get("/:id", asyncHandler(getProductHandler));

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate(createProductSchema),
  asyncHandler(createProductHandler)
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(updateProductSchema),
  asyncHandler(updateProductHandler)
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), asyncHandler(deleteProductHandler));

export default router;