import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDb } from "../config/db.js";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { Teacher } from "../models/Teacher.js";
import { TeacherPosition } from "../models/TeacherPosition.js";

function toObjectId(v) {
  if (v && typeof v === "object" && "$oid" in v) return new mongoose.Types.ObjectId(v.$oid);
  if (typeof v === "string" && /^[a-fA-F0-9]{24}$/.test(v)) return new mongoose.Types.ObjectId(v);
  return v;
}

function reviveExtendedJson(value) {
  if (Array.isArray(value)) return value.map(reviveExtendedJson);
  if (value && typeof value === "object") {
    if ("$oid" in value) return toObjectId(value);
    if ("$date" in value) return new Date(value.$date);
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = reviveExtendedJson(v);
    return out;
  }
  return value;
}

async function readJsonFile(filePath) {
  const raw = await fs.readFile(filePath, "utf8");
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) return reviveExtendedJson(JSON.parse(trimmed));

  // NDJSON fallback
  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  return lines.map((l) => reviveExtendedJson(JSON.parse(l)));
}

async function main() {
  const args = process.argv.slice(2);
  const usersPath = args[0];
  const teachersPath = args[1];
  const positionsPath = args[2];
  if (!usersPath || !teachersPath || !positionsPath) {
    // eslint-disable-next-line no-console
    console.log(
      "Usage: node src/scripts/importSeed.js <users.json> <teachers.json> <teacherpositions.json>"
    );
    process.exit(1);
  }

  await connectDb(env.MONGODB_URI);

  const [users, teachers, positions] = await Promise.all([
    readJsonFile(path.resolve(usersPath)),
    readJsonFile(path.resolve(teachersPath)),
    readJsonFile(path.resolve(positionsPath)),
  ]);

  // Drop + re-import (safe for test environment)
  await Promise.all([
    User.deleteMany({}),
    Teacher.deleteMany({}),
    TeacherPosition.deleteMany({}),
  ]);

  // Hash password for users and ensure isDeleted is false
  const defaultHash = await bcrypt.hash("123456", 10);
  users.forEach((u, i) => {
    u.passwordHash = defaultHash;
    if (!u.email) u.email = `user${i}@school.edu.vn`;
    u.isDeleted = false;
  });

  teachers.forEach(t => {
    t.isDeleted = false;
  });

  positions.forEach(p => {
    p.isDeleted = false;
  });

  // import order: positions -> users -> teachers
  if (positions.length) await TeacherPosition.insertMany(positions);
  if (users.length) await User.insertMany(users);
  if (teachers.length) await Teacher.insertMany(teachers);

  // Re-create the admin user to ensure admin access
  const adminExists = await User.findOne({ email: "admin@school.edu.vn" });
  if (!adminExists) {
    await User.create({
      name: "Admin",
      email: "admin@school.edu.vn",
      passwordHash: defaultHash,
      role: "ADMIN",
    });
  }

  // eslint-disable-next-line no-console
  console.log("[seed] imported", {
    positions: positions.length,
    users: users.length,
    teachers: teachers.length,
  });

  await mongoose.disconnect();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("[seed] failed", e);
  process.exit(1);
});

