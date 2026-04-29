import mongoose from "mongoose";

const { Schema } = mongoose;

const teacherPositionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    des: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

teacherPositionSchema.index({ code: 1 }, { unique: true });

export const TeacherPosition = mongoose.model(
  "TeacherPosition",
  teacherPositionSchema,
  "teacherpositions"
);

