import crypto from "node:crypto";

export function generate10DigitCode() {
  // uniform-ish 10-digit numeric string, leading zeros allowed
  const bytes = crypto.randomBytes(5);
  const n = bytes.readUIntBE(0, 5) % 10_000_000_000;
  return String(n).padStart(10, "0");
}

