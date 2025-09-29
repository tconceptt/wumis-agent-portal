import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { utilities } from "@/lib/schema";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db
    .select({ slug: utilities.slug, name: utilities.name })
    .from(utilities);

  return NextResponse.json(rows, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
