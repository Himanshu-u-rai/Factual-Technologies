export const MAX_MEDIA_UPLOAD_BYTES = 1_800_000;

export type AllowedImageMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const RIFF_TAG = [0x52, 0x49, 0x46, 0x46] as const; // "RIFF"
const WEBP_TAG = [0x57, 0x45, 0x42, 0x50] as const; // "WEBP"
const FTYP_TAG = [0x66, 0x74, 0x79, 0x70] as const; // "ftyp"
const AVIF_TAG = [0x61, 0x76, 0x69, 0x66] as const; // "avif"
const AVIS_TAG = [0x61, 0x76, 0x69, 0x73] as const; // "avis"

const MEDIA_ID_REGEX = /^[a-z0-9_-]{8,64}$/i;
const MAX_FILENAME_LENGTH = 120;

function matchesBytes(bytes: Uint8Array, offset: number, expected: readonly number[]): boolean {
  if (bytes.length < offset + expected.length) return false;
  for (let i = 0; i < expected.length; i++) {
    if (bytes[offset + i] !== expected[i]) return false;
  }
  return true;
}

/**
 * Validates allowed raster image formats strictly via magic-byte signatures.
 * Rejects SVG, HTML, GIF, scripts, empty payloads, and unknown binary formats.
 */
export function detectImageMime(bytes: Uint8Array): AllowedImageMime | null {
  if (!bytes || bytes.length < 3) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchesBytes(bytes, 0, PNG_SIGNATURE)) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (bytes.length >= 12 && matchesBytes(bytes, 0, RIFF_TAG) && matchesBytes(bytes, 8, WEBP_TAG)) {
    return "image/webp";
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (
    bytes.length >= 12 &&
    matchesBytes(bytes, 4, FTYP_TAG) &&
    (matchesBytes(bytes, 8, AVIF_TAG) || matchesBytes(bytes, 8, AVIS_TAG))
  ) {
    return "image/avif";
  }

  return null;
}

/** Reduces an uploaded filename to a safe basename (max 120 chars, `[a-zA-Z0-9._-]`). */
export function sanitizeMediaFilename(raw: string): string {
  const input = typeof raw === "string" ? raw : "";
  const base = input.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/-+\./g, ".")
    .replace(/^[._-]+/, "")
    .replace(/[-.]+$/, "");

  if (!cleaned) return "image";
  if (cleaned.length <= MAX_FILENAME_LENGTH) return cleaned;

  const dotIdx = cleaned.lastIndexOf(".");
  if (dotIdx > 0 && cleaned.length - dotIdx <= 10) {
    const ext = cleaned.slice(dotIdx);
    const stem = cleaned.slice(0, MAX_FILENAME_LENGTH - ext.length).replace(/[-.]+$/, "");
    return stem ? `${stem}${ext}` : cleaned.slice(0, MAX_FILENAME_LENGTH);
  }
  return cleaned.slice(0, MAX_FILENAME_LENGTH);
}

/** Checks whether a media asset identifier matches `/^[a-z0-9_-]{8,64}$/i`. */
export function isValidMediaId(id: string): boolean {
  return typeof id === "string" && MEDIA_ID_REGEX.test(id);
}
