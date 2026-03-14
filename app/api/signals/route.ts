import { NextResponse } from "next/server";
import { createSignal, listSignals } from "@/services/signal-service";

export async function GET() {
  const signals = await listSignals();
  return NextResponse.json(signals);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const signal = await createSignal(body);
    return NextResponse.json(signal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}
