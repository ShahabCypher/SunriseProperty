import type { UserDocument } from "../modules/users/users.model.ts";

declare global {
  namespace Express {
    interface Request {
      // Set by authenticateToken / optionalAuth
      user?: UserDocument;
    }
  }
}

export {};
