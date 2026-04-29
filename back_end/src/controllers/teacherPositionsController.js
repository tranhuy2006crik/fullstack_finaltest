import { z } from "zod";
import { TeacherPosition } from "../models/TeacherPosition.js";
import { badRequest } from "../utils/httpError.js";

const createSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  des: z.string().optional().default(""),
  isActive: z.coerce.boolean().optional().default(true),
});

export async function createTeacherPosition(req, res) {
  const payload = createSchema.parse(req.body);
  const code = payload.code.trim().toUpperCase();

  const exists = await TeacherPosition.findOne({ code });
  if (exists) throw badRequest("Code already exists");

  const doc = await TeacherPosition.create({
    name: payload.name,
    code,
    des: payload.des,
    isActive: payload.isActive,
    isDeleted: false,
  });

  return res.status(201).json({
    data: {
      id: String(doc._id),
      code: doc.code,
      name: doc.name,
    },
  });
}

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  des: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
});

export async function updateTeacherPosition(req, res) {
  const { id } = req.params;
  const payload = updateSchema.parse(req.body);

  const doc = await TeacherPosition.findOne({ _id: id, isDeleted: false });
  if (!doc) throw badRequest("Position not found");

  const update = {};
  if (payload.name) update.name = payload.name;
  if (payload.code) {
    const code = payload.code.trim().toUpperCase();
    const exists = await TeacherPosition.findOne({ code, _id: { $ne: id } });
    if (exists) throw badRequest("Code already exists");
    update.code = code;
  }
  if (payload.des !== undefined) update.des = payload.des;
  if (payload.isActive !== undefined) update.isActive = payload.isActive;

  await TeacherPosition.findByIdAndUpdate(id, update);

  return res.json({ message: "Position updated successfully" });
}

export async function deleteTeacherPosition(req, res) {
  const { id } = req.params;
  const doc = await TeacherPosition.findOne({ _id: id, isDeleted: false });
  if (!doc) throw badRequest("Position not found");

  // Optional: Check if any teacher is using this position
  // const inUse = await Teacher.countDocuments({ teacherPositionsId: id, isDeleted: false });
  // if (inUse > 0) throw badRequest("Position is in use by teachers");

  await TeacherPosition.findByIdAndUpdate(id, { isDeleted: true });

  return res.json({ message: "Position deleted successfully" });
}

export async function listTeacherPositions(_req, res) {
  const docs = await TeacherPosition.find({ isDeleted: false }).sort({ createdAt: -1 });
  return res.json({
    data: docs.map((d) => ({
      id: String(d._id),
      name: d.name,
      code: d.code,
      des: d.des,
      isActive: d.isActive,
    })),
  });
}

