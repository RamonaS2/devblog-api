
import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import {
  create,
  listPublished,
  getBySlug,
  listMine,
  update,
  remove,
} from "../controllers/post.controller";

const postRouter = Router();

// Public routes
postRouter.get("/", listPublished);
postRouter.get("/mine", authenticate, listMine);
postRouter.get("/:slug", getBySlug);

// Protected routes
postRouter.post("/", authenticate, create);
postRouter.patch("/:id", authenticate, update);
postRouter.delete("/:id", authenticate, remove);

export default postRouter;
