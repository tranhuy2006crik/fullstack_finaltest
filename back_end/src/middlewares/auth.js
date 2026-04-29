import { asyncHandler } from "../utils/asyncHandler.js";
import { unauthorized, forbidden } from "../utils/httpError.js";
import { verifyAccessToken } from "../auth/token.js";

export const requireAuth = asyncHandler(async (req, _res, _next) => {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");
  if (type !== "Bearer" || !token) throw unauthorized("Missing Bearer token");

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    _next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw unauthorized("Token expired");
    }
    throw unauthorized("Invalid token");
  }
});

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    return next();
  };
}

