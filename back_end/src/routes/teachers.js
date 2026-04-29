import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTeacher,
  listTeachers,
  updateTeacher,
  deleteTeacher,
} from "../controllers/teachersController.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

export const teachersRouter = Router();

teachersRouter.get("/", asyncHandler(listTeachers));
teachersRouter.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(createTeacher)
);
teachersRouter.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(updateTeacher)
);
teachersRouter.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(deleteTeacher)
);

