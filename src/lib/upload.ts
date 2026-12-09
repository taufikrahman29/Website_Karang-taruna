import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

const ALLOWED_DOC_TYPES: Record<string, string> = {
  "application/pdf": ".pdf",
  "text/plain": ".txt",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-excel": ".xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
};

const ALLOWED_ASPIRATION_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

const ALLOWED_SK_TYPES: Record<string, string> = {
  "application/pdf": ".pdf",
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10MB

export async function saveUploadedFile(
  file: File,
  folder: "images" | "documents" | "avatars" | "reports" | "aspirations" | "sk"
): Promise<{
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}> {
  const isDocFolder = folder === "documents";
  const isAspiration = folder === "aspirations";
  const isSk = folder === "sk";
  const allowedMap = isSk
    ? ALLOWED_SK_TYPES
    : isAspiration
    ? ALLOWED_ASPIRATION_TYPES
    : isDocFolder
    ? { ...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOC_TYPES }
    : ALLOWED_IMAGE_TYPES;

  const ext = allowedMap[file.type];
  if (!ext) {
    throw new Error(
      isSk
        ? "Dokumen SK wajib berformat PDF (.pdf)."
        : isAspiration
        ? "Format lampiran tidak diizinkan. Gunakan JPG, PNG, WEBP, atau PDF."
        : isDocFolder
        ? "Format file tidak diizinkan. Gunakan PDF, DOC/DOCX, XLS/XLSX, TXT, atau gambar (PNG/JPG/WEBP)."
        : "Format gambar tidak diizinkan. Gunakan PNG, JPG, WEBP, atau SVG."
    );
  }

  const maxBytes = isDocFolder || isSk ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    throw new Error(
      `Ukuran file melebihi batas maksimum (${isDocFolder || isSk ? "10MB" : "5MB"}).`
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const safeBase = file.name
    .replace(/\.[^/.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .slice(0, 40);

  const uniqueName = `${safeBase || "file"}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const targetDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, uniqueName), buffer);

  return {
    url: `/uploads/${folder}/${uniqueName}`,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  };
}
