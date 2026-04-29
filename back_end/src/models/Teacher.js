import mongoose from "mongoose";

const { Schema } = mongoose;

const degreeSchema = new Schema(
  {
    type: { type: String, required: true, trim: true },
    school: { type: String, required: true, trim: true },
    major: { type: String, required: true, trim: true },
    year: { type: Number },
    isGraduated: { type: Boolean, default: true },
  },
  { _id: false }
);

const teacherSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    code: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      immutable: true,
      default: () => Math.floor(1000000000 + Math.random() * 9000000000).toString()
    },
    startDate: { type: Date },
    endDate: { type: Date },
    teacherPositionsId: [
      { type: Schema.Types.ObjectId, ref: "TeacherPosition" },
    ],
    degrees: {
      type: [degreeSchema],
      default: [],
    },
  },
  { timestamps: true }
);



teacherSchema.index({ userId: 1 }, { unique: true });

export const Teacher = mongoose.model("Teacher", teacherSchema, "teachers");

