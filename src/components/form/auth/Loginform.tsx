"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

interface LoginRequestType {
  email: string;
  password: string;
}

const inputClassName =
  "flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50";

const labelClassName = "text-sm font-medium leading-none text-zinc-950";

export default function LoginForm() {
  const router = useRouter();
  const [serverMessage, setServerMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequestType>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onHandleLoginForm = async (data: LoginRequestType) => {
    setServerMessage(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        setServerMessage({
          type: "error",
          text:
            responseData?.message ||
            `Login failed (${response.status}). Please check your credentials.`,
        });
        return;
      }

      setServerMessage({
        type: "success",
        text: responseData?.message || "Logged in successfully!",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      setServerMessage({
        type: "error",
        text: "Network error occurred while logging in.",
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6 space-y-1.5">
        <h3 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Welcome back
        </h3>
        <p className="text-sm text-zinc-500">
          Enter your email and password to sign in to your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onHandleLoginForm)} className="space-y-4">
        {/* Email */}
        <div className="space-y-2">
          <label htmlFor="email" className={labelClassName}>
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="m@example.com"
            {...register("email", { required: "Email is required" })}
            className={inputClassName}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <label htmlFor="password" className={labelClassName}>
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            {...register("password", {
              required: "Password is required",
            })}
            className={inputClassName}
          />
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        {/* Server Error / Success Banner */}
        {serverMessage && (
          <p
            className={`text-xs ${
              serverMessage.type === "error"
                ? "text-red-600"
                : "text-emerald-600"
            }`}>
            {serverMessage.text}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-9 w-full items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow transition-colors hover:bg-zinc-900/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-50">
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
