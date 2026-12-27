import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  MAX_MEDIA_UPLOAD_BYTES,
  detectImageMime,
  sanitizeMediaFilename,
} from "@/lib/media-validation";
import { requireAdmin } from "@/lib/server/auth";
import { getClientIp } from "@/lib/server/crypto";
import { dbQuery, recordAuditLog } from "@/lib/server/db";

interface DbMediaAssetMetaRow {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: Date | string;
}

function toMediaMeta(row: DbMediaAssetMetaRow) {
  return {
    id: row.id,
    url: `/api/media/${row.id}`,
    filename: row.filename,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

/** Lists uploaded media asset metadata (newest first, max 100, excluding binary bytes). */
export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const res = await dbQuery<DbMediaAssetMetaRow>(
    `SELECT id, filename, mime_type, size_bytes, created_at
     FROM media_assets
     ORDER BY created_at DESC
     LIMIT 100`
  );

  return NextResponse.json({ media: res.rows.map(toMediaMeta) });
}

/** Validates and stores an uploaded raster image in PostgreSQL `media_assets`. */
export async function POST(req: Request) {
  const auth = await requireAdmin({ touch: true });
  if ("response" in auth) return auth.response;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file field." }, { status: 400 });
  }

  if (file.size <= 0) {
    return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
  }

  if (file.size > MAX_MEDIA_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: `Image exceeds the maximum upload size of ${MAX_MEDIA_UPLOAD_BYTES} bytes.` },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength <= 0) {
    return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
  }

  if (bytes.byteLength > MAX_MEDIA_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: `Image exceeds the maximum upload size of ${MAX_MEDIA_UPLOAD_BYTES} bytes.` },
      { status: 400 }
    );
  }

  const mimeType = detectImageMime(bytes);
  if (!mimeType) {
    return NextResponse.json(
      { error: "Unsupported or invalid image format. Allowed: JPEG, PNG, WebP, AVIF." },
      { status: 400 }
    );
  }

  const filename = sanitizeMediaFilename(file.name || "image");
  const id = `img-${crypto.randomUUID()}`;

  const inserted = await dbQuery<{ created_at: Date | string }>(
    `INSERT INTO media_assets (id, filename, mime_type, bytes, size_bytes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING created_at`,
    [id, filename, mimeType, Buffer.from(bytes), bytes.byteLength]
  );

  const createdAtRaw = inserted.rows[0]?.created_at;
  const createdAt =
    createdAtRaw instanceof Date
      ? createdAtRaw.toISOString()
      : new Date(createdAtRaw || Date.now()).toISOString();

  await recordAuditLog({
    actor: auth.admin.email,
    category: "CMS",
    action: "Media Uploaded",
    ipAddress: getClientIp(req),
    details: `Uploaded media "${filename}" (${id}, ${mimeType}, ${bytes.byteLength} bytes).`,
  });

  return NextResponse.json(
    {
      ok: true,
      media: {
        id,
        url: `/api/media/${id}`,
        filename,
        mimeType,
        sizeBytes: bytes.byteLength,
        createdAt,
      },
    },
    { status: 201 }
  );
}
