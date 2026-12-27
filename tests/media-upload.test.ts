import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  MAX_MEDIA_UPLOAD_BYTES,
  detectImageMime,
  isValidMediaId,
  sanitizeMediaFilename,
} from "../src/lib/media-validation";
import { proxy } from "../src/proxy";

const enc = new TextEncoder();

test("MAX_MEDIA_UPLOAD_BYTES stays within Caddy 2MB body limit with multipart headroom", () => {
  assert.equal(MAX_MEDIA_UPLOAD_BYTES, 1_800_000);
  assert.ok(MAX_MEDIA_UPLOAD_BYTES < 2 * 1024 * 1024);
});

test("detectImageMime accepts JPEG, PNG, WebP, and AVIF magic bytes", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  const jpegMin = new Uint8Array([0xff, 0xd8, 0xff]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  const webp = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, // RIFF
    0x24, 0x00, 0x00, 0x00, // size
    0x57, 0x45, 0x42, 0x50, // WEBP
    0x56, 0x50, 0x38, 0x20,
  ]);
  const avif = new Uint8Array([
    0x00, 0x00, 0x00, 0x1c,
    ...enc.encode("ftypavif"),
    0x00, 0x00, 0x00, 0x00,
  ]);
  const avis = new Uint8Array([
    0x00, 0x00, 0x00, 0x1c,
    ...enc.encode("ftypavis"),
    0x00, 0x00, 0x00, 0x00,
  ]);

  assert.equal(detectImageMime(jpeg), "image/jpeg");
  assert.equal(detectImageMime(jpegMin), "image/jpeg");
  assert.equal(detectImageMime(png), "image/png");
  assert.equal(detectImageMime(webp), "image/webp");
  assert.equal(detectImageMime(avif), "image/avif");
  assert.equal(detectImageMime(avis), "image/avif");
});

test("detectImageMime rejects SVG, HTML, GIF, scripts, truncated, and empty payloads", () => {
  assert.equal(detectImageMime(new Uint8Array(0)), null);
  assert.equal(detectImageMime(new Uint8Array([0xff, 0xd8])), null);
  assert.equal(detectImageMime(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a])), null);
  assert.equal(detectImageMime(enc.encode("<svg xmlns=\"http://www.w3.org/2000/svg\"></svg>")), null);
  assert.equal(detectImageMime(enc.encode("<?xml version=\"1.0\"?><svg></svg>")), null);
  assert.equal(detectImageMime(enc.encode("<!DOCTYPE html><html><script>alert(1)</script></html>")), null);
  assert.equal(detectImageMime(enc.encode("<html><body>hi</body></html>")), null);
  assert.equal(detectImageMime(enc.encode("GIF89a\x01\x00\x01\x00\x80\x00\x00")), null);
  assert.equal(detectImageMime(enc.encode("GIF87a\x01\x00\x01\x00\x80\x00\x00")), null);
  assert.equal(detectImageMime(enc.encode("#!/bin/sh\necho pwn")), null);
  assert.equal(detectImageMime(enc.encode("function test() { return 1; }")), null);
  assert.equal(
    detectImageMime(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45])),
    null
  );
  assert.equal(
    detectImageMime(new Uint8Array([0x00, 0x00, 0x00, 0x18, ...enc.encode("ftypisom")])),
    null
  );
});

test("sanitizeMediaFilename returns safe basenames capped at 120 chars", () => {
  assert.equal(sanitizeMediaFilename("../../etc/passwd.png"), "passwd.png");
  assert.equal(sanitizeMediaFilename("C:\\Users\\alice\\hero banner (1).webp"), "hero-banner-1.webp");
  assert.equal(sanitizeMediaFilename("case-study_01.avif"), "case-study_01.avif");
  assert.equal(sanitizeMediaFilename(".hidden..file\u0000.jpg"), "hidden.file.jpg");
  assert.equal(sanitizeMediaFilename("../../../"), "image");
  assert.equal(sanitizeMediaFilename(""), "image");
  assert.equal(sanitizeMediaFilename("..."), "image");

  const longName = `${"a".repeat(160)}.webp`;
  const sanitized = sanitizeMediaFilename(longName);
  assert.equal(sanitized.length, 120);
  assert.ok(sanitized.endsWith(".webp"));
  assert.match(sanitized, /^[a-zA-Z0-9._-]+$/);

  const longNoExt = "b".repeat(200);
  assert.equal(sanitizeMediaFilename(longNoExt).length, 120);
});

test("isValidMediaId accepts safe IDs and rejects invalid or traversal inputs", () => {
  assert.equal(isValidMediaId("img-550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidMediaId("AbCd1234"), true);
  assert.equal(isValidMediaId("a".repeat(64)), true);
  assert.equal(isValidMediaId("img_1234-5678"), true);

  assert.equal(isValidMediaId(""), false);
  assert.equal(isValidMediaId("short_1"), false);
  assert.equal(isValidMediaId("a".repeat(65)), false);
  assert.equal(isValidMediaId("../admin/settings"), false);
  assert.equal(isValidMediaId("img-1234.png"), false);
  assert.equal(isValidMediaId("img 12345678"), false);
  assert.equal(isValidMediaId("img/12345678"), false);
  assert.equal(isValidMediaId("img-1234<script>"), false);
});

test("proxy lets GET /api/media/* keep public caching while protecting mutations and /api/admin/media", async () => {
  const prevOrigin = process.env.APP_ORIGIN;
  const prevTrust = process.env.TRUST_PROXY;
  try {
    process.env.APP_ORIGIN = "https://factualtechnologies.tech";
    process.env.TRUST_PROXY = "false";

    const mediaGet = new NextRequest(
      "https://factualtechnologies.tech/api/media/img-550e8400-e29b-41d4-a716-446655440000",
      { method: "GET", headers: { host: "factualtechnologies.tech" } }
    );
    const mediaGetRes = await proxy(mediaGet);
    assert.equal(mediaGetRes.status, 200);
    assert.equal(mediaGetRes.headers.get("cache-control"), null);

    const mediaCrossPost = new NextRequest(
      "https://factualtechnologies.tech/api/media/img-550e8400-e29b-41d4-a716-446655440000",
      {
        method: "POST",
        headers: {
          host: "factualtechnologies.tech",
          origin: "https://attacker.example",
        },
      }
    );
    const mediaCrossPostRes = await proxy(mediaCrossPost);
    assert.equal(mediaCrossPostRes.status, 403);
    assert.equal(mediaCrossPostRes.headers.get("cache-control"), "no-store, private");

    const mediaOptions = new NextRequest(
      "https://factualtechnologies.tech/api/media/img-550e8400-e29b-41d4-a716-446655440000",
      { method: "OPTIONS", headers: { host: "factualtechnologies.tech" } }
    );
    const mediaOptionsRes = await proxy(mediaOptions);
    assert.equal(mediaOptionsRes.status, 403);

    const adminMediaGet = new NextRequest("https://factualtechnologies.tech/api/admin/media", {
      method: "GET",
      headers: { host: "factualtechnologies.tech" },
    });
    const adminMediaGetRes = await proxy(adminMediaGet);
    assert.equal(adminMediaGetRes.status, 401);
    assert.equal(adminMediaGetRes.headers.get("cache-control"), "no-store, private");
  } finally {
    if (prevOrigin === undefined) delete process.env.APP_ORIGIN;
    else process.env.APP_ORIGIN = prevOrigin;
    if (prevTrust === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = prevTrust;
  }
});
