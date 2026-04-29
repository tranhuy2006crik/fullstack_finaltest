import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { login, registerAdmin } from "../controllers/authController.js";

export const authRouter = Router();

authRouter.post("/login", asyncHandler(login));
authRouter.post("/register-admin", asyncHandler(registerAdmin));

