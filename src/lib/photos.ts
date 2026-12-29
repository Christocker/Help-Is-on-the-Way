import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

/** Photos added in the admin panel. Kept outside the code, so updates can't touch them. */
const ROOT = process.env.PHOTO_DIR || path.join(homedir(), ".local/share/kandili/photos");

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// Only names this file creates, so no request can reach another folder.
const NAME = /^(?:categories|events)\/[a-z0-9-]+\.(jpg|png|webp|gif)$/;

export async function savePhoto(folder: "categories" | "events", id: string, photo: File) {
  const extension = TYPES[photo.type];
  if (!extension) return { url: null, error: "only JPG, PNG, WebP and GIF photos are allowed." };
  // A new name per upload, so no browser or cache shows the old photo.
  const name = `${folder}/${id}-${Date.now()}.${extension}`;
  if (!NAME.test(name)) return { url: null, error: "the photo could not be named." };
  try {
    await mkdir(path.join(ROOT, folder), { recursive: true });
    await writeFile(path.join(ROOT, name), Buffer.from(await photo.arrayBuffer()));
    return { url: `/photos/${name}`, error: null };
  } catch (error) {
    console.error("Could not save the photo:", error);
    return { url: null, error: "the photo could not be saved on the server." };
  }
}

export async function deletePhoto(url: string | null | undefined) {
  const name = url?.startsWith("/photos/") ? url.slice("/photos/".length) : "";
  if (NAME.test(name)) await rm(path.join(ROOT, name), { force: true });
}

export async function readPhoto(name: string) {
  const extension = NAME.exec(name)?.[1];
  if (!extension) return null;
  const type = Object.keys(TYPES).find((key) => TYPES[key] === extension)!;
  const data = await readFile(path.join(ROOT, name)).catch(() => null);
  return data && { data, type };
}
