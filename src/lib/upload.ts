import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

export async function saveUploadedFile(
  buffer: Buffer,
  originalName: string
): Promise<{ filePath: string; fileName: string }> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const ext = path.extname(originalName) || ".jpg";
  const id = randomUUID();
  const safeFileName = `${id}${ext}`;
  await fs.writeFile(path.join(UPLOADS_DIR, safeFileName), buffer);
  return { filePath: `uploads/${safeFileName}`, fileName: originalName };
}

export async function deleteUploadedFile(filePath: string): Promise<void> {
  const absPath = path.join(process.cwd(), filePath);
  await fs.unlink(absPath).catch(() => {});
}

export async function readUploadedFile(filePath: string): Promise<Buffer> {
  const absPath = path.join(process.cwd(), filePath);
  return fs.readFile(absPath);
}
