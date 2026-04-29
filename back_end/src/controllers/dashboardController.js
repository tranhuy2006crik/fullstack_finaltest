import { Teacher } from "../models/Teacher.js";
import { TeacherPosition } from "../models/TeacherPosition.js";
import { User } from "../models/User.js";

export async function getDashboardStats(_req, res) {
  const [teacherCount, positionCount, userCount] = await Promise.all([
    Teacher.countDocuments({ isDeleted: false }),
    TeacherPosition.countDocuments({ isDeleted: false }),
    User.countDocuments({ isDeleted: false }),
  ]);

  // For now, these are placeholder values as we don't have Class/Student models in the schema images
  // but they were mentioned in the previous UI implementation
  const classCount = 12;
  const studentCount = 450;

  return res.json({
    data: {
      teachers: teacherCount,
      positions: positionCount,
      users: userCount,
      classes: classCount,
      students: studentCount,
    },
  });
}
