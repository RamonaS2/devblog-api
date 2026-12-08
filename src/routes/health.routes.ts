import { Router } from "express";
import { prisma } from "../config/prisma";

const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: "ok",
      message: "DevBlog API is running",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[Health Check] Database connection failed:", error);

    return res.status(503).json({
      status: "error",
      message: "Database connection failed",
      database: "disconnected",
    });
  }
});

export default healthRouter;
