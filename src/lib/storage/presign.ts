/**
 * AWS Signature V4 query string presigning (S3 compatible), used for
 * Cloudflare R2 uploads. No SDK: Node's crypto is enough. Kept free of app
 * imports so it can be tested against the published AWS example.
 */
import { createHash, createHmac } from "node:crypto";

export type PresignInput = {
  method: "GET" | "PUT";
  /** Bucket host, e.g. "<account>.r2.cloudflarestorage.com" */
  host: string;
  /** Path with leading slash, e.g. "/bucket/products/x.webp". Not yet encoded. */
  path: string;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  expiresSeconds: number;
  now: Date;
  /** Extra signed headers besides host, lower case names */
  headers?: Record<string, string>;
};

const hmac = (key: Buffer | string, data: string) => createHmac("sha256", key).update(data, "utf8").digest();
const sha256 = (data: string) => createHash("sha256").update(data, "utf8").digest("hex");

/** RFC 3986 encoding, as S3 expects */
const enc = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

export function presignUrl(i: PresignInput): string {
  const amzDate = i.now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const day = amzDate.slice(0, 8);
  const scope = `${day}/${i.region}/s3/aws4_request`;

  const headers: Record<string, string> = { host: i.host, ...(i.headers ?? {}) };
  const headerNames = Object.keys(headers).map((h) => h.toLowerCase()).sort();
  const signedHeaders = headerNames.join(";");
  const canonicalHeaders = headerNames.map((h) => `${h}:${String(headers[h]).trim()}\n`).join("");

  const query: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${i.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(i.expiresSeconds),
    "X-Amz-SignedHeaders": signedHeaders,
  };
  const canonicalQuery = Object.keys(query)
    .sort()
    .map((k) => `${enc(k)}=${enc(query[k])}`)
    .join("&");
  const canonicalPath = i.path.split("/").map(enc).join("/");

  const canonicalRequest = [i.method, canonicalPath, canonicalQuery, canonicalHeaders, signedHeaders, "UNSIGNED-PAYLOAD"].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");

  const kDate = hmac(`AWS4${i.secretAccessKey}`, day);
  const kRegion = hmac(kDate, i.region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  return `https://${i.host}${canonicalPath}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}
