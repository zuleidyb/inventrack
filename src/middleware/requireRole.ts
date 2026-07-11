import { Request, Response, NextFunction } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors/AppError";

export function requireRole(...allowedRoles: Array<"ADMIN" | "CUSTOMER">) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError("You don't have permission to perform this action");
    }
    next();
  };
}