import { DUMMY_BASE_URL } from "@/lib/products";
import { NextResponse } from "next/server";

type ProductRouteContext = {
  params: Promise<{ id: number | string }>;
};

async function forwardMutation(
  id: number | string,
  method: "PATCH" | "DELETE",
  body?: Record<string, unknown>,
) {
  try {
    const response = await fetch(`${DUMMY_BASE_URL}/products/${id}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            typeof data?.message === "string"
              ? data.message
              : `Product request failed with status ${response.status}.`,
        },
        { status: response.status },
      );
    }

    return NextResponse.json(data ?? {}, { status: response.status });
  } catch (error) {
    console.error(`DummyJSON ${method} product request failed:`, error);
    return NextResponse.json(
      { error: "Unable to reach DummyJSON. Please try again." },
      { status: 502 },
    );
  }
}

export async function GET(
  _request: Request,
  { params }: ProductRouteContext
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

export async function PATCH(
  request: Request,
  { params }: ProductRouteContext,
) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const { title, price, category, stock } = body;
  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof stock !== "number" ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    return NextResponse.json(
      { error: "Provide a name, category, valid price, and whole-number stock." },
      { status: 400 },
    );
  }

  const { id } = await params;
  return forwardMutation(id, "PATCH", {
    title: title.trim(),
    price,
    category: category.trim(),
    stock,
  });
}

export async function DELETE(
  _request: Request,
  { params }: ProductRouteContext,
) {
  const { id } = await params;
  return forwardMutation(id, "DELETE");
}