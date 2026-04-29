import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/User.js";
import { badRequest, unauthorized } from "../utils/httpError.js";
import { signAccessToken, signRefreshToken } from "../auth/token.js";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false });
  if (!user) throw unauthorized("Invalid credentials");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw unauthorized("Invalid credentials");

  const payload = { sub: String(user._id), role: user.role, email: user.email, name: user.name };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return res.json({
    data: {
      user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    },
  });
}

const registerAdminSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function registerAdmin(req, res) {
  const { name, email, password } = registerAdminSchema.parse(req.body);
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw badRequest("Email already exists");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: "ADMIN",
    isDeleted: false,
  });

  return res.status(201).json({
    data: { id: String(user._id), name: user.name, email: user.email, role: user.role },
  });
}

