import { test } from "node:test";
import assert from "node:assert/strict";
import { presignUrl } from "./presign.ts";

// "Example: Presigned URL" from the AWS S3 docs (Authenticating Requests:
// Using Query Parameters, Signature Version 4).
test("matches the published AWS presigned URL example", () => {
  const url = presignUrl({
    method: "GET",
    host: "examplebucket.s3.amazonaws.com",
    path: "/test.txt",
    accessKeyId: "AKIAIOSFODNN7EXAMPLE",
    secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    region: "us-east-1",
    expiresSeconds: 86400,
    now: new Date("2013-05-24T00:00:00Z"),
  });
  assert.ok(url.endsWith("X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404"), url);
  assert.ok(url.includes("X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20130524%2Fus-east-1%2Fs3%2Faws4_request"));
});

test("content type is a signed header on uploads", () => {
  const url = presignUrl({
    method: "PUT",
    host: "acc.r2.cloudflarestorage.com",
    path: "/bucket/products/a b.webp",
    accessKeyId: "k",
    secretAccessKey: "s",
    region: "auto",
    expiresSeconds: 300,
    now: new Date("2025-01-01T00:00:00Z"),
    headers: { "content-type": "image/webp" },
  });
  assert.ok(url.includes("X-Amz-SignedHeaders=content-type%3Bhost"));
  assert.ok(url.includes("/bucket/products/a%20b.webp?"));
});
