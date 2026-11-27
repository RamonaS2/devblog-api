
import type { RequestHandler } from "express";
import {
  createPostSchema,
  updatePostSchema,
  postIdSchema,
  postSlugSchema,
  paginationSchema,
} from "../schemas/post.schema";
import {
  createPost,
  listPublishedPosts,
  getPublishedPostBySlug,
  listMyPosts,
  updatePost,
  deletePost,
} from "../services/post.service";

export const create: RequestHandler = async (req, res, next) => {
  try {
    const validation = createPostSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid request data.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const post = await createPost(req.user!.id, validation.data);

    return res.status(201).json({
      status: "success",
      post,
    });
  } catch (error) {
    return next(error);
  }
};

export const listPublished: RequestHandler = async (req, res, next) => {
  try {
    const validation = paginationSchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid pagination parameters.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await listPublishedPosts(validation.data);

    return res.status(200).json({
      status: "success",
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

export const getBySlug: RequestHandler = async (req, res, next) => {
  try {
    const validation = postSlugSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid post slug.",
      });
    }

    const post = await getPublishedPostBySlug(validation.data.slug);

    return res.status(200).json({
      status: "success",
      post,
    });
  } catch (error) {
    return next(error);
  }
};

export const listMine: RequestHandler = async (req, res, next) => {
  try {
    const validation = paginationSchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid pagination parameters.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await listMyPosts(req.user!.id, validation.data);

    return res.status(200).json({
      status: "success",
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    const idValidation = postIdSchema.safeParse(req.params);
    const bodyValidation = updatePostSchema.safeParse(req.body);

    if (!idValidation.success || !bodyValidation.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid request data.",
        errors: {
          params: idValidation.success
            ? undefined
            : idValidation.error.flatten().fieldErrors,
          body: bodyValidation.success
            ? undefined
            : bodyValidation.error.flatten().fieldErrors,
        },
      });
    }

    const post = await updatePost(
      idValidation.data.id,
      req.user!.id,
      bodyValidation.data,
    );

    return res.status(200).json({
      status: "success",
      post,
    });
  } catch (error) {
    return next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    const validation = postIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        status: "error",
        message: "Invalid post ID.",
      });
    }

    await deletePost(validation.data.id, req.user!.id);

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
