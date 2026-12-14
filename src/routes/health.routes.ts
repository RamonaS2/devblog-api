import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { Router } from "express";
import { lookup } from "node:dns/promises";
import { createConnection } from "node:net";
import { prisma } from "../config/prisma";

const healthRouter = Router();

async function testTcpConnection(): Promise<void> {
    console.log("[Certificate Check] Working directory:", process.cwd());

    console.log(
      "[Certificate Check] CA file exists:",
      existsSync(resolve(process.cwd(), "prisma/tidb-ca.pem")),
    );
  
  try {

    const addresses = await lookup(
      "gateway01.us-west-2.prod.aws.tidbcloud.com",
      { all: true },
    );

    console.log("[Network Check] DNS resolved:", addresses);

    await new Promise<void>((resolve, reject) => {
      const socket = createConnection({
        host: "gateway01.us-west-2.prod.aws.tidbcloud.com",
        port: 4000,
      });

      socket.setTimeout(10000);

      socket.once("connect", () => {
        console.log("[Network Check] TCP connection successful");
        socket.destroy();
        resolve();
      });

      socket.once("timeout", () => {
        socket.destroy();
        reject(new Error("TCP connection timeout"));
      });

      socket.once("error", reject);
    });
  } catch (error) {
    console.error("[Network Check] Failed:", error);
  }
}

healthRouter.get("/", async (_req, res) => {
  await testTcpConnection();

  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: "ok",
      message: "DevBlog API is running",
      database: "connected",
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
