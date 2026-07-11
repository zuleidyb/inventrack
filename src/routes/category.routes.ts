import { Router } from "express";
import {
  listCategoriesHandler,
  getCategoryHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from "../controllers/category.controller";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import { createCategorySchema, updateCategorySchema } from "../services/category.schemas";

const router = Router();

// Anyone can view categories - no auth required
router.get("/", asyncHandler(listCategoriesHandler));
router.get("/:id", asyncHandler(getCategoryHandler));

// Only admins can manage categories
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate(createCategorySchema),
  asyncHandler(createCategoryHandler)
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(updateCategorySchema),
  asyncHandler(updateCategoryHandler)
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), asyncHandler(deleteCategoryHandler));

export default router;