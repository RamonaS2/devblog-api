
import type { RequestHandler } from "express";
import { prisma } from "../config/prisma";

export const getCurrentUser: RequestHandler = async (
  req,
  res,
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: req.user!.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  if (!user) {
    return res.status(404).json({
      status: "error",
      message: "User not found.",
    });
  }

  return res.status(200).json({
    status: "success",
    user,
  });
};
