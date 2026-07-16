import { NextResponse } from "next/server";
import { getDecompositionData } from "@/lib/decomposition-data";

export async function GET() {
  return NextResponse.json(getDecompositionData());
}
