import { Router } from "express";
import { authRouter } from "./auth.js";
import { teachersRouter } from "./teachers.js";
import { teacherPositionsRouter } from "./teacherPositions.js";
import { dashboardRouter } from "./dashboard.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/teachers", teachersRouter);
apiRouter.use("/teacher-positions", teacherPositionsRouter);
apiRouter.use("/dashboard", dashboardRouter);

