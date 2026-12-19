import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const SyncRequestSchema = z.object({
  appsScriptUrl: z.string().url(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = SyncRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Apps Script URL" },
        { status: 400 }
      );
    }

    const res = await fetch(parsed.data.appsScriptUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return NextResponse.json(
        {
          connected: false,
          records: [],
          message:
            "Google Apps Script endpoint is reachable for public form submissions, but JSON read sync requires deploying a doGet() JSON feed or Google Sheets API service-account credentials.",
        },
        { status: 200 }
      );
    }

    const json = await res.json();
    const records = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
      ? json.data
      : [];

    return NextResponse.json({
      connected: true,
      records,
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        connected: false,
        records: [],
        error: err instanceof Error ? err.message : "Sync failed",
      },
      { status: 500 }
    );
  }
}
