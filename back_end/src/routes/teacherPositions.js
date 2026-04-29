import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTeacherPosition,
  listTeacherPositions,
  updateTeacherPosition,
  deleteTeacherPosition,
} from "../controllers/teacherPositionsController.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const teacherPositionsRouter = Router();

teacherPositionsRouter.get("/", asyncHandler(listTeacherPositions));
teacherPositionsRouter.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(createTeacherPosition)
);
teacherPositionsRouter.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(updateTeacherPosition)
);
teacherPositionsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(deleteTeacherPosition)
);

