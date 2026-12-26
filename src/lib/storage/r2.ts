import "server-only";
import { presignUrl } from "./presign";

/**
 * Cloudflare R2 settings. All five are needed; without them uploads fall
 * back to Supabase Storage. The secret never leaves the server: the browser
 * only receives short lived, single object upload URLs.
 */
export function getR2Env() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/$/, "");
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) return null;
  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
}

export function presignR2Put(key: string, contentType: string) {
  const env = getR2Env();
  if (!env) return null;
  const url = presignUrl({
    method: "PUT",
    host: `${env.accountId}.r2.cloudflarestorage.com`,
    path: `/${env.bucket}/${key}`,
    accessKeyId: env.accessKeyId,
    secretAccessKey: env.secretAccessKey,
    region: "auto",
    expiresSeconds: 300,
    now: new Date(),
    headers: { "content-type": contentType },
  });
  return { uploadUrl: url, publicUrl: `${env.publicUrl}/${key}` };
}
