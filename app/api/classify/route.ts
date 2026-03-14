import { NextResponse } from "next/server";
import { classifySignal } from "@/services/ai-service";

export async function POST(request: Request) {
  const body = await request.json();
  const result = await classifySignal(String(body.note ?? ""));
  return NextResponse.json(result);
}
