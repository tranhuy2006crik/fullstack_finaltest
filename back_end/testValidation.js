import mongoose from 'mongoose';
import { User } from './src/models/User.js';
import { Teacher } from './src/models/Teacher.js';
import { connectDb } from './src/config/db.js';
import { env } from './src/config/env.js';
import fs from 'fs/promises';

function toObjectId(v) {
  if (v && typeof v === 'object' && '$oid' in v) return new mongoose.Types.ObjectId(v.$oid);
  if (typeof v === 'string' && /^[a-fA-F0-9]{24}$/.test(v)) return new mongoose.Types.ObjectId(v);
  return v;
}
function reviveExtendedJson(value) {
  if (Array.isArray(value)) return value.map(reviveExtendedJson);
  if (value && typeof value === 'object') {
    if ('$oid' in value) return toObjectId(value);
    if ('$date' in value) return new Date(value.$date);
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = reviveExtendedJson(v);
    return out;
  }
  return value;
}

async function run() {
  await connectDb(env.MONGODB_URI);
  
  const teachersStr = await fs.readFile('school.teachers.json', 'utf8');
  const teachers = JSON.parse(teachersStr).map(reviveExtendedJson);
  
  try {
    const res = await Teacher.insertMany(teachers); // removed ordered: false
    console.log('Teacher insert length:', res.length);
  } catch (e) {
    console.error('Teacher Insert Error:', e.message);
  }

  process.exit(0);
}
run();