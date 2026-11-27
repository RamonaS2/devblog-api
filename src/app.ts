
import express from "express";
import cors from "cors";
import helmet from "helmet";
import healthRouter from "./routes/health.routes";
import authRouter from "./routes/auth.routes";
import userRouter from "./routes/user.routes";
import postRouter from "./routes/post.routes";
import { errorHandler } from "./middlewares/error.middleware";


const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/posts", postRouter);

app.use(errorHandler);

export default app;
