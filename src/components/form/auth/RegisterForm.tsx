"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

interface RegisterRequestType {
  username: string;
  phoneNumber: string;
  address: {
    addressLine1: string;
    addressLine2: string;
    road: string;
    linkAddress: string;
  };
  email: string;
  password: string;
  confirmPassword: string;
  profile: string;
}

const inputClassName =
  "flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50";

const labelClassName =
  "text-sm font-medium leading-none text-zinc-950 peer-disabled:cursor-not-allowed peer-disabled:opacity-70";

export default function RegisterForm() {
  const [serverMessage, setServerMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterRequestType>({
    defaultValues: {
      username: "istad",
      phoneNumber: "",
      address: {
        addressLine1: "",
        addressLine2: "",
        road: "",
        linkAddress: "",
      },
      email: "",
      password: "",
      confirmPassword: "",
      profile:
        "https://i.pinimg.com/736x/f7/34/a7/f734a768d85c2a743c35d667e3cde441.jpg",
    },
  });

  const onHandleRegisterForm = async (data: RegisterRequestType) => {
    setServerMessage(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError = responseData?.error;
        const description =
          typeof apiError?.description === "string"
            ? apiError.description
            : apiError?.description &&
                typeof apiError.description === "object"
              ? Object.values(apiError.description)
                  .filter((value): value is string => typeof value === "string")
                  .join(" ")
              : null;
        setServerMessage({
          type: "error",
          text:
            responseData?.message ||
            description ||
            `Registration failed (${response.status}). Please try again.`,
        });
        return;
      }

      setServerMessage({
        type: "success",
        text: responseData?.message || "Account registered successfully!",
      });
      reset();
    } catch (error) {
      console.error("Register error:", error);
      setServerMessage({
        type: "error",
        text: "Network error occurred while registering.",
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6 space-y-1.5">
        <h3 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Create an account
        </h3>
        <p className="text-sm text-zinc-500">
          Enter your details below to register your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onHandleRegisterForm)} className="space-y-4">
        {/* Username */}
        <div className="space-y-2">
          <label htmlFor="username" className={labelClassName}>
            Username
          </label>
          <input
            id="username"
            type="text"
            placeholder="johndoe"
            {...register("username", { required: "Username is required" })}
            className={inputClassName}
          />
          {errors.username && (
            <p className="text-xs text-red-600">{errors.username.message}</p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-2">
          <label htmlFor="phoneNumber" className={labelClassName}>
            Phone Number
          </label>
          <input
            id="phoneNumber"
            type="tel"
            placeholder="+1 (555) 000-0000"
            {...register("phoneNumber", {
              required: "Phone number is required",
            })}
            className={inputClassName}
          />
          {errors.phoneNumber && (
            <p className="text-xs text-red-600">{errors.phoneNumber.message}</p>
          )}
        </div>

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
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "At least 8 characters" },
              pattern: {
                value: /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
                message:
                  "Use uppercase and lowercase letters, a number, and a special character (@$!%*?&)",
              },
            })}
            className={inputClassName}
          />
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className={labelClassName}>
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: value =>
                value === getValues("password") || "Passwords do not match",
            })}
            className={inputClassName}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-red-600">
              {errors.confirmPassword.message}
            </p>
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
          {isSubmitting ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
