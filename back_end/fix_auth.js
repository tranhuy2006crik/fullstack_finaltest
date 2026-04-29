import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./src/models/User.js";
import { env } from "./src/config/env.js";

async function fixUsers() {
  await mongoose.connect(env.MONGODB_URI);
  console.log("Connected to DB");

  const passwordHash = await bcrypt.hash("123456", 10);

  // 1. Update existing users to have a default passwordHash if missing
  const result = await User.updateMany(
    { passwordHash: { $exists: false } },
    { $set: { passwordHash: passwordHash } }
  );
  console.log(`Updated ${result.modifiedCount} users with default passwordHash`);

  // 2. Ensure admin@example.com exists
  const adminEmail = "admin@example.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  
  if (!existingAdmin) {
    await User.create({
      name: "Admin System",
      email: adminEmail,
      passwordHash: passwordHash,
      role: "ADMIN",
      isDeleted: false
    });
    console.log(`Created default admin: ${adminEmail} / 123456`);
  } else {
    existingAdmin.passwordHash = passwordHash;
    existingAdmin.role = "ADMIN";
    await existingAdmin.save();
    console.log(`Updated existing admin: ${adminEmail} to have password 123456`);
  }

  await mongoose.disconnect();
  console.log("Done");
}

fixUsers().catch(console.error);
