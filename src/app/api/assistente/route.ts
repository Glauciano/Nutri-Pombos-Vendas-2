import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ configured: true, mode: "offline" });
}

export async function POST() {
  return NextResponse.json({ text: "Modo offline ativo." });
}
