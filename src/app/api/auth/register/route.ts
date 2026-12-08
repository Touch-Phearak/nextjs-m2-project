import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { DUMMY_BASE_URL } from "@/lib/products";

interface RegisterPayload {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export async function POST(request: NextRequest) {
  let body: RegisterPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  if (!body.username?.trim() || !body.email?.trim() || !body.password) {
    return NextResponse.json(
      { message: "Username, email, and password are required." },
      { status: 400 },
    );
  }

  if (body.password !== body.confirmPassword) {
    return NextResponse.json(
      { message: "Passwords do not match." },
      { status: 400 },
    );
  }

  let response: Response;
  try {
    const baseUrl = DUMMY_BASE_URL.replace(/\/+$/, "");
    response = await fetch(`${baseUrl}/users/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName: "Demo", lastName: "User" }),
    });
  } catch (error) {
    console.error("DummyJSON registration request failed:", error);
    return NextResponse.json(
      { message: "Unable to reach DummyJSON. Please try again." },
      { status: 502 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { message: "DummyJSON could not create the demo account." },
      { status: 502 },
    );
  }

  const cookieStore = await cookies();
  cookieStore.set("dummy_demo_session", randomUUID(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return NextResponse.json(
    {
      message:
        "Demo registration succeeded. DummyJSON does not save new accounts.",
    },
    { status: 201 },
  );
}
