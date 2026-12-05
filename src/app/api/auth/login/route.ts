import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

function getErrorMessage(
  responseBody: Record<string, unknown>,
  status: number
) {
  if (typeof responseBody.message === "string") {
    return responseBody.message;
  }

  const apiError = responseBody.error;
  if (typeof apiError === "object" && apiError !== null) {
    const description = (apiError as Record<string, unknown>).description;
    if (typeof description === "string") {
      return description;
    }
    if (typeof description === "object" && description !== null) {
      const details = Object.values(description).filter(
        (value): value is string => typeof value === "string"
      );
      if (details.length > 0) {
        return details.join(" ");
      }
    }
  }

  return `Login failed (${status})`;
}

export async function POST(request: NextRequest) {
  let loginData: unknown;

  try {
    loginData = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid login request body" },
      { status: 400 }
    );
  }

  const baseUrl = process.env.ISHOP_BASE_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    console.error("ISHOP_BASE_URL is not configured");
    return NextResponse.json(
      { message: "Login service is not configured" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${baseUrl}/users/user-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginData),
    });
    const rawText = await response.text();
    let responseData: unknown = {};

    if (rawText) {
      try {
        responseData = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          { message: "Invalid response from login server" },
          { status: response.ok ? 502 : response.status }
        );
      }
    }

    const responseBody =
      typeof responseData === "object" &&
      responseData !== null &&
      !Array.isArray(responseData)
        ? (responseData as Record<string, unknown>)
        : {};

    if (!response.ok) {
      return NextResponse.json(
        { message: getErrorMessage(responseBody, response.status) },
        { status: response.status }
      );
    }

    if (typeof responseBody.refreshToken === "string") {
      const cookieStore = await cookies();
      cookieStore.set("refresh_ishop_token", responseBody.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });
    }

    return NextResponse.json(responseData, { status: 200 });
  } catch (error: unknown) {
    console.error("Login route error:", error);
    return NextResponse.json(
      { message: "Login request could not be completed" },
      { status: 502 }
    );
  }
}
