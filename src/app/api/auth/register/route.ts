import { NextRequest, NextResponse } from "next/server";

interface RegisterPayload {
  username?: string;
  phoneNumber?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  profile?: string;
  address?: {
    addressLine1?: string;
    addressLine2?: string;
    road?: string;
    linkAddress?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const baseUrl = process.env.ISHOP_BASE_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { message: "Server configuration error: ISHOP_BASE_URL is not set." },
        { status: 500 }
      );
    }

    let body: RegisterPayload;
    try {
      body = (await request.json()) as RegisterPayload;
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const username = body.username?.trim();
    const phoneNumber = body.phoneNumber?.trim() ?? "";
    const email = body.email?.trim();
    const password = body.password;
    const confirmPassword = body.confirmPassword;

    if (!username || !email || !password) {
      return NextResponse.json(
        { message: "Username, email, and password are required." },
        { status: 400 }
      );
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match." },
        { status: 400 }
      );
    }

    const upstreamPayload = {
      username,
      phoneNumber,
      email,
      password,
      confirmPassword: confirmPassword ?? password,
      profile:
        body.profile ||
        "https://i.pinimg.com/736x/f7/34/a7/f734a768d85c2a743c35d667e3cde441.jpg",
      address: {
        addressLine1: body.address?.addressLine1 ?? "",
        addressLine2: body.address?.addressLine2 ?? "",
        road: body.address?.road ?? "",
        linkAddress: body.address?.linkAddress ?? "",
      },
    };

    const upstreamResponse = await fetch(
      `${baseUrl}/users/user-signup?emailVerified=true`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(upstreamPayload),
      }
    );

    const rawText = await upstreamResponse.text();
    let responseData: Record<string, unknown> = {};
    if (rawText) {
      try {
        responseData = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        responseData = { message: rawText };
      }
    }

    if (!upstreamResponse.ok) {
      const errorMessage =
        (typeof responseData.message === "string" && responseData.message) ||
        `Registration failed with status ${upstreamResponse.status}.`;
      return NextResponse.json(
        { ...responseData, message: errorMessage },
        { status: upstreamResponse.status }
      );
    }

    return NextResponse.json(responseData, { status: upstreamResponse.status });
  } catch (error) {
    console.error("Register route error:", error);
    return NextResponse.json(
      { message: "Unable to reach registration server. Please try again." },
      { status: 500 }
    );
  }
}
