import { DUMMY_BASE_URL } from "@/lib/products";
import { NextResponse } from "next/server";

export async function GET() {
  const response = await fetch(`${DUMMY_BASE_URL}/products`);

  if (!response.ok) {
    return NextResponse.json(
      { error: "Unable to fetch products." },
      { status: response.status }
    );
  }

  return NextResponse.json(await response.json());
}