
import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return res.status(409).json({
      status: "error",
      message: "A resource with this value already exists.",
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
  }

  if (error?.type === "entity.parse.failed" && error.status === 400) {
    return res.status(400).json({ status: "error", message: "Invalid JSON." });
  }

  console.error("Unexpected server error.");

  return res.status(500).json({
    status: "error",
    message: "Internal server error.",
  });
};
