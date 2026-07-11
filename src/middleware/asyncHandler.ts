import { Request, Response, NextFunction, RequestHandler } from "express";

// Wraps an async route handler so any thrown error (or rejected promise)
// automatically gets forwarded to next(), which routes it to our
// errorHandler middleware - without this, Express 4/5 don't catch
// async errors automatically and the request would just hang.
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}