import { NextResponse } from "next/server";
import { approveAutoCapturedSignal } from "@/services/signal-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const signal = await approveAutoCapturedSignal(body.id);
    return NextResponse.json(signal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}
