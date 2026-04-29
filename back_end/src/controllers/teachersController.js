import bcrypt from "bcryptjs";
import { z } from "zod";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Teacher } from "../models/Teacher.js";
import { TeacherPosition } from "../models/TeacherPosition.js";
import { badRequest } from "../utils/httpError.js";
import { generate10DigitCode } from "../services/codeService.js";

const degreeSchema = z.object({
  type: z.string().min(1),
  school: z.string().min(1),
  major: z.string().min(1),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  isGraduated: z.coerce.boolean().optional().default(true),
});

const createTeacherSchema = z.object({
  // user fields
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  phoneNumber: z.string().optional().default(""),
  address: z.string().optional().default(""),
  identity: z.string().optional().default(""),
  dob: z.coerce.date().optional(),

  // teacher fields
  isActive: z.coerce.boolean().optional().default(true),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  teacherPositionsId: z.array(z.string()).optional().default([]),
  degrees: z.array(degreeSchema).optional().default([]),
});

export async function createTeacher(req, res) {
  const payload = createTeacherSchema.parse(req.body);

  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) throw badRequest("Email already exists");

  const positionIds = payload.teacherPositionsId.map((id) => new mongoose.Types.ObjectId(id));
  if (positionIds.length > 0) {
    const count = await TeacherPosition.countDocuments({
      _id: { $in: positionIds },
      isDeleted: false,
    });
    if (count !== positionIds.length) throw badRequest("Invalid teacherPositionsId");
  }

  let createdUserId = null;

  try {
    const passwordHash = await bcrypt.hash(payload.password ?? "123456", 10);
    const user = await User.create({
      name: payload.name,
      email: payload.email.toLowerCase(),
      passwordHash,
      phoneNumber: payload.phoneNumber,
      address: payload.address,
      identity: payload.identity,
      dob: payload.dob,
      role: "TEACHER",
      isDeleted: false,
    });
    createdUserId = user._id;

    let code = generate10DigitCode();
    // retry on unique collisions
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const exists = await Teacher.findOne({ code });
      if (!exists) break;
      code = generate10DigitCode();
    }

    const teacher = await Teacher.create({
      userId: user._id,
      code,
      isActive: payload.isActive,
      isDeleted: false,
      startDate: payload.startDate,
      endDate: payload.endDate,
      teacherPositionsId: positionIds,
      degrees: payload.degrees,
    });

    return res.status(201).json({
      data: {
        id: String(teacher._id),
        code: teacher.code,
      },
    });
  } catch (e) {
    if (createdUserId) {
      // rollback user creation manually if teacher creation fails
      await User.findByIdAndDelete(createdUserId);
    }
    throw e;
  }
}

const listSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  q: z.string().optional().default(""),
});

export async function listTeachers(req, res) {
  const { page, limit, q } = listSchema.parse(req.query);
  const skip = (page - 1) * limit;

  let userIds = null;
  if (q.trim()) {
    const rx = new RegExp(q.trim(), "i");
    const users = await User.find({
      isDeleted: false,
      role: "TEACHER",
      $or: [{ name: rx }, { email: rx }, { phoneNumber: rx }],
    }).select({ _id: 1 });
    userIds = users.map((u) => u._id);
  }

  const filter = {
    isDeleted: false,
    ...(userIds ? { userId: { $in: userIds } } : {}),
  };

  const [total, teachers] = await Promise.all([
    Teacher.countDocuments(filter),
    Teacher.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "userId", select: "name email phoneNumber address dob identity role isDeleted" })
      .populate({ path: "teacherPositionsId", select: "name code des isActive isDeleted" }),
  ]);

  const data = teachers.map((t) => {
    const u = t.userId;
    return {
      id: String(t._id),
      code: t.code,
      isActive: t.isActive,
      startDate: t.startDate,
      endDate: t.endDate,
      user: u
        ? {
            id: String(u._id),
            name: u.name,
            email: u.email,
            phoneNumber: u.phoneNumber,
            address: u.address,
            identity: u.identity,
            dob: u.dob,
          }
        : null,
      teacherPositions: (t.teacherPositionsId ?? []).map((p) => ({
        id: String(p._id),
        code: p.code,
        name: p.name,
        des: p.des,
        isActive: p.isActive,
      })),
      degrees: t.degrees ?? [],
    };
  });

  return res.json({
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
}

const updateTeacherSchema = z.object({
  // user fields
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  identity: z.string().optional(),
  dob: z.coerce.date().optional(),

  // teacher fields
  isActive: z.coerce.boolean().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  teacherPositionsId: z.array(z.string()).optional(),
  degrees: z.array(degreeSchema).optional(),
});

export async function updateTeacher(req, res) {
  const { id } = req.params;
  const payload = updateTeacherSchema.parse(req.body);

  const teacher = await Teacher.findOne({ _id: id, isDeleted: false });
  if (!teacher) throw badRequest("Teacher not found");

  // Update User
  const userUpdate = {};
  if (payload.name) userUpdate.name = payload.name;
  if (payload.email) {
    const existing = await User.findOne({ 
      email: payload.email.toLowerCase(), 
      _id: { $ne: teacher.userId } 
    });
    if (existing) throw badRequest("Email already exists");
    userUpdate.email = payload.email.toLowerCase();
  }
  if (payload.phoneNumber !== undefined) userUpdate.phoneNumber = payload.phoneNumber;
  if (payload.address !== undefined) userUpdate.address = payload.address;
  if (payload.identity !== undefined) userUpdate.identity = payload.identity;
  if (payload.dob !== undefined) userUpdate.dob = payload.dob;

  if (Object.keys(userUpdate).length > 0) {
    await User.findByIdAndUpdate(teacher.userId, userUpdate);
  }

  // Update Teacher
  const teacherUpdate = {};
  if (payload.isActive !== undefined) teacherUpdate.isActive = payload.isActive;
  if (payload.startDate !== undefined) teacherUpdate.startDate = payload.startDate;
  if (payload.endDate !== undefined) teacherUpdate.endDate = payload.endDate;
  if (payload.teacherPositionsId !== undefined) {
    const positionIds = payload.teacherPositionsId.map((pid) => new mongoose.Types.ObjectId(pid));
    if (positionIds.length > 0) {
      const count = await TeacherPosition.countDocuments({
        _id: { $in: positionIds },
        isDeleted: false,
      });
      if (count !== positionIds.length) throw badRequest("Invalid teacherPositionsId");
    }
    teacherUpdate.teacherPositionsId = positionIds;
  }
  if (payload.degrees !== undefined) teacherUpdate.degrees = payload.degrees;

  if (Object.keys(teacherUpdate).length > 0) {
    await Teacher.findByIdAndUpdate(id, teacherUpdate);
  }

  return res.json({ message: "Teacher updated successfully" });
}

export async function deleteTeacher(req, res) {
  const { id } = req.params;
  const teacher = await Teacher.findOne({ _id: id, isDeleted: false });
  if (!teacher) throw badRequest("Teacher not found");

  await Teacher.findByIdAndUpdate(id, { isDeleted: true });
  await User.findByIdAndUpdate(teacher.userId, { isDeleted: true });

  return res.json({ message: "Teacher deleted successfully" });
}

