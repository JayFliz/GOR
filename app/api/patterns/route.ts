import { NextResponse } from "next/server";
import { createPattern, listPatterns } from "@/services/pattern-service";

export async function GET() {
  const patterns = await listPatterns();
  return NextResponse.json(patterns);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pattern = await createPattern(body);
    return NextResponse.json(pattern, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}
