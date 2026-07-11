import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";

// Express 5 makes req.query a read-only getter, so we can't reassign it
// directly. Instead we attach the validated/coerced result under a new
// property and read from there in the controller.
export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    (req as any).validatedQuery = schema.parse(req.query);
    next();
  };
}