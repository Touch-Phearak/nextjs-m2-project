import { NextRequest, NextResponse } from "next/server";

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

  return `Registration failed (${status})`;
}

export async function POST(request: NextRequest) {
  let registerData: unknown;

  try {
    registerData = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid registration request body" },
      { status: 400 }
    );
  }

  const baseUrl = process.env.ISHOP_BASE_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    console.error("ISHOP_BASE_URL is not configured");
    return NextResponse.json(
      { message: "Registration service is not configured" },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${baseUrl}/users/user-signup?emailVerified=true`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      }
    );
    const rawText = await response.text();
    let responseData: unknown = {};

    if (rawText) {
      try {
        responseData = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          { message: "Invalid response from registration server" },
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
    const apiError =
      typeof responseBody.error === "object" && responseBody.error !== null
        ? (responseBody.error as Record<string, unknown>)
        : null;
    const reportedStatus = Number(apiError?.code);
    const status = !response.ok
      ? response.status
      : apiError
        ? reportedStatus >= 400 && reportedStatus <= 599
          ? reportedStatus
          : 400
        : response.status;

    if (status >= 400) {
      return NextResponse.json(
        { ...responseBody, message: getErrorMessage(responseBody, status) },
        { status }
      );
    }

    return NextResponse.json(responseData, { status });
  } catch (error: unknown) {
    console.error("Registration route error:", error);
    return NextResponse.json(
      { message: "Registration request could not be completed" },
      { status: 502 }
    );
  }
}