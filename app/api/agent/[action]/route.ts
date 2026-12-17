import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { findMedicine, readPackDetails, readSafetyNotes } from "@/lib/checkpill/site-actions";

/*
  Read-only data for CheckPill's assistant and for other agent sites' bridge frames on this origin.
  GET only, public data only, nothing is stored. Input is checked here, whatever the browser sent.
*/

const text = z.string().trim().min(1).max(80);
const id = z.string().regex(/^[a-z0-9-]{1,60}$/);

const readers = {
  "find-medicine": (params: URLSearchParams) => {
    const query = text.safeParse(params.get("query"));
    return query.success ? findMedicine(query.data) : null;
  },
  "safety-notes": (params: URLSearchParams) => {
    const parsed = z.object({ id, stage: z.string().max(20) }).safeParse({
      id: params.get("id"),
      stage: params.get("stage"),
    });
    return parsed.success ? readSafetyNotes(parsed.data.id, parsed.data.stage) : null;
  },
  "pack-details": (params: URLSearchParams) => {
    const parsed = id.safeParse(params.get("id"));
    return parsed.success ? readPackDetails(parsed.data) : null;
  },
} as const;

function isReader(value: string): value is keyof typeof readers {
  return Object.hasOwn(readers, value);
}

export async function GET(request: NextRequest, { params }: RouteContext<"/api/agent/[action]">) {
  const { action } = await params;
  if (!isReader(action)) {
    return NextResponse.json({ ok: false, reason: "Unknown action." }, { status: 404 });
  }
  const result = readers[action](request.nextUrl.searchParams);
  if (!result) {
    return NextResponse.json({ ok: false, reason: "Missing or invalid input." }, { status: 400 });
  }
  return NextResponse.json(result, { headers: { "Cache-Control": "public, max-age=300" } });
}
