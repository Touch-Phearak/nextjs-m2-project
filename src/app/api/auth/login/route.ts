import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { DUMMY_BASE_URL } from "@/lib/products";

type DummyUser = {
  email?: unknown;
  password?: unknown;
};

export async function POST(request: NextRequest) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email and password are required." },
      { status: 400 },
    );
  }

  let usersResponse: Response;
  try {
    const baseUrl = DUMMY_BASE_URL.replace(/\/+$/, "");
    usersResponse = await fetch(
      `${baseUrl}/users?limit=0&select=email,password`,
      { cache: "no-store" },
    );
  } catch (error) {
    console.error("DummyJSON user lookup failed:", error);
    return NextResponse.json(
      { message: "Unable to reach DummyJSON. Please try again." },
      { status: 502 },
    );
  }

  if (!usersResponse.ok) {
    return NextResponse.json(
      { message: "DummyJSON could not provide demo users." },
      { status: 502 },
    );
  }

  const data = (await usersResponse.json().catch(() => null)) as
    | { users?: DummyUser[] }
    | null;
  if (!Array.isArray(data?.users)) {
    return NextResponse.json(
      { message: "DummyJSON returned an invalid user list." },
      { status: 502 },
    );
  }

  const normalizedEmail = email.toLowerCase();
  const userExists = data.users.some(
    user =>
      typeof user.email === "string" &&
      user.email.toLowerCase() === normalizedEmail &&
      typeof user.password === "string" &&
      user.password === password,
  );

  if (!userExists) {
    return NextResponse.json(
      { message: "Invalid email or password. Use a seeded DummyJSON demo user." },
      { status: 401 },
    );
  }

  const cookieStore = await cookies();
  cookieStore.set("dummy_demo_session", randomUUID(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return NextResponse.json({ message: "Login successful." });
}
