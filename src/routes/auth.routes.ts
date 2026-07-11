import { Router } from "express";
import { registerHandler, loginHandler, meHandler } from "../controllers/auth.controller";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/requireAuth";
import { registerSchema, loginSchema } from "../services/auth.schemas";

const router = Router();

router.post("/register", validate(registerSchema), asyncHandler(registerHandler));
router.post("/login", validate(loginSchema), asyncHandler(loginHandler));
router.get("/me", requireAuth, asyncHandler(meHandler));

export default router;