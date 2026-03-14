import { NextResponse } from "next/server";
import { createRitual, listRituals } from "@/services/ritual-service";

export async function GET() {
  const rituals = await listRituals();
  return NextResponse.json(rituals);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ritual = await createRitual(body);
    return NextResponse.json(ritual, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 400 });
  }
}
