import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import { enquiryApiSchema } from "@/lib/validation/enquiry";

/**
 * Records an enquiry for the admin inbox when Supabase is configured.
 * The visitor's WhatsApp hand off never depends on this succeeding.
 *
 * Abuse controls: same origin check, honeypot field, payload size limit,
 * schema validation and a small per IP rate limit. Inserts go through the
 * anon key and are restricted by Row Level Security (insert only).
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return NextResponse.json({ error: "Cross origin requests are not allowed." }, { status: 403 });
  }

  const raw = await request.text();
  if (raw.length > 10_000) {
    return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = enquiryApiSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid enquiry.", issues: parsed.error.issues.map((i) => i.message) }, { status: 422 });
  }

  const data = parsed.data;
  // Honeypot filled: pretend success so bots learn nothing
  if (data.website) return NextResponse.json({ stored: false }, { status: 202 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many enquiries. Please try again later." }, { status: 429 });
  }

  const supabase = createPublicClient();
  if (!supabase) {
    // Demo mode: nothing is stored. The enquiry still reaches the showroom on WhatsApp.
    return NextResponse.json({ stored: false, reason: "database-not-configured" }, { status: 202 });
  }

  const { error } = await supabase.from("enquiries").insert({
    kind: data.kind,
    name: data.name,
    phone: data.phone || null,
    locality: data.locality || null,
    product_slug: data.productSlug || null,
    summary: data.summary,
    details: {
      preferredDate: data.preferredDate || null,
      projectType: data.projectType || null,
      approximateArea: data.approximateArea || null,
      message: data.message || null,
    },
  });

  if (error) {
    console.error("[enquiries] insert failed:", error.message);
    return NextResponse.json({ stored: false }, { status: 202 });
  }
  return NextResponse.json({ stored: true }, { status: 201 });
}
