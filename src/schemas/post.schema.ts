
import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().trim().min(3).max(150),
  content: z.string().trim().min(10),
  published: z.boolean().optional().default(false),
});

export const updatePostSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  content: z.string().trim().min(10).optional(),
  published: z.boolean().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided.",
  },
);

export const postIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const postSlugSchema = z.object({
  slug: z.string().trim().min(1).max(180),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
