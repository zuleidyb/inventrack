// Extends Express's Request type to include our authenticated user info,
// attached by the requireAuth middleware. This lets every route handler
// use req.user with full type-checking instead of `any`.
export interface AuthUser {
  id: string;
  email: string;
  role: "ADMIN" | "CUSTOMER";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};