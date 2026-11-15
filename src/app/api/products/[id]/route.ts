import { DUMMY_BASE_URL } from "@/lib/products";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: number | string }> }
) {
  const { id } = await params;
  const response = await fetch(`${DUMMY_BASE_URL}/products/${id}`);

  if (!response.ok) {
    return NextResponse.json(
      { error: "Unable to fetch product." },
      { status: response.status }
    );
  }

  return NextResponse.json(await response.json());
}