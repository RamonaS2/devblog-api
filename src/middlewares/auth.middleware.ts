
import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

export const authenticate: RequestHandler = (
  req,
  res,
  next,
) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return next(new Error("JWT_SECRET is not configured."));
  }

  const authorization = req.headers.authorization;
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1];

  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Authentication token is required.",
    });
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      !/^[1-9]\d*$/.test(decoded.sub)
    ) {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token.",
      });
    }

    const payload = decoded as JwtPayload;

    req.user = {
      id: Number(payload.sub),
    };

    return next();
  } catch {
    return res.status(401).json({
      status: "error",
      message: "Invalid or expired authentication token.",
    });
  }
};
