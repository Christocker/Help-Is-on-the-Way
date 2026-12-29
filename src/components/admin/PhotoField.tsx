"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CoverImage } from "@/components/ui/CoverImage";

const MAX_EDGE = 1600;

/** Phone photos are often 5 MB or more. Shrink them before uploading. */
export async function shrinkPhoto(file: File): Promise<File> {
  if (file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 400_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d")!;
    // JPEG has no transparency.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    // A format this browser can't read. The server decides whether it's allowed.
    return file;
  }
}

/** Photo picker with a live preview. Submits as `photo` or `remove_photo`. */
export function PhotoField({ current }: { current: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const shown = preview ?? (removed ? null : current);

  return (
    <div>
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview, nothing to optimise
          <img src={preview} alt="Selected photo" className="size-full object-cover" />
        ) : (
          <CoverImage src={shown} sizes="520px" icon="photo" alt="Current photo" />
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => input.current?.click()}>
          {shown ? "Change photo" : "Add photo"}
        </Button>
        {shown && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => {
              if (input.current) input.current.value = "";
              setPreview(null);
              setRemoved(true);
            }}
          >
            Remove
          </Button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        aria-label="Photo"
        onChange={(e) => {
          const file = e.target.files?.[0];
          setPreview(file ? URL.createObjectURL(file) : null);
        }}
      />
      <input type="hidden" name="remove_photo" value={removed && !preview ? "1" : ""} />
    </div>
  );
}
