
import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { getCurrentUser } from "../controllers/user.controller";

const userRouter = Router();

userRouter.get("/me", authenticate, getCurrentUser);

export default userRouter;
