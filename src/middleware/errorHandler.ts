import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import { ZodError } from "zod";

// Express recognizes this as an error handler specifically because it has
// 4 parameters (err, req, res, next) - this must stay last in app.use() chain.
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err instanceof Error && "details" in err ? { details: (err as any).details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Invalid input",
      details: err.issues,
    });
  }

  // Anything else is an unexpected bug - log it fully, but don't leak
  // internal details to the client.
  console.error("Unexpected error:", err);
  return res.status(500).json({ error: "Something went wrong" });
}