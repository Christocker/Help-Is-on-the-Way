import { readPhoto } from "@/lib/photos";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const photo = await readPhoto((await params).path.join("/"));
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.data), {
    headers: { "Content-Type": photo.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
