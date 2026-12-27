import { NextResponse } from "next/server";
import { isValidMediaId } from "@/lib/media-validation";
import { dbQuery } from "@/lib/server/db";

interface DbMediaAssetRow {
  mime_type: string;
  bytes: Buffer | Uint8Array;
  size_bytes: number;
}

/** Serves a stored raster image from PostgreSQL with immutable public caching headers. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isValidMediaId(id)) {
    return NextResponse.json(
      { error: "Invalid media ID." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = await dbQuery<DbMediaAssetRow>(
    "SELECT mime_type, bytes, size_bytes FROM media_assets WHERE id = $1",
    [id]
  );

  const row = res.rows[0];
  if (!row) {
    return NextResponse.json(
      { error: "Media not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return new NextResponse(new Uint8Array(row.bytes), {
    status: 200,
    headers: {
      "Content-Type": row.mime_type,
      "Content-Length": String(row.size_bytes),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
