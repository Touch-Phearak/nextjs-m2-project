"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface LoginFormValues {
  email: string;
  password: string;
  confirmPassword: string;
}

export default function LoginFormController() {
  const router = useRouter();
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const form = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerMessage(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email.trim(),
          password: data.password,
        }),
      });
      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        setServerMessage(responseData?.message || "Unable to log in.");
        return;
      }

      router.replace("/dashboard");
    } catch {
      setServerMessage("Network error occurred while logging in. Please try again.");
    }
  };

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Field data-invalid={Boolean(form.formState.errors.email)}>
              <FieldLabel htmlFor="login-email">Email</FieldLabel>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="example@gmail.com"
                aria-invalid={Boolean(form.formState.errors.email)}
                {...form.register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address",
                  },
                })}
              />
              {form.formState.errors.email && (
                <FieldError errors={[form.formState.errors.email]} />
              )}
            </Field>
            <Field data-invalid={Boolean(form.formState.errors.password)}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(form.formState.errors.password)}
                {...form.register("password", {
                  required: "Password is required",
                  deps: ["confirmPassword"],
                })}
              />
              {form.formState.errors.password && (
                <FieldError errors={[form.formState.errors.password]} />
              )}
            </Field>
            <Field data-invalid={Boolean(form.formState.errors.confirmPassword)}>
              <FieldLabel htmlFor="login-confirm-password">
                Confirm Password
              </FieldLabel>
              <Input
                id="login-confirm-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                {...form.register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: value =>
                    value === form.getValues("password") ||
                    "Passwords do not match",
                })}
              />
              {form.formState.errors.confirmPassword && (
                <FieldError errors={[form.formState.errors.confirmPassword]} />
              )}
            </Field>
          </FieldGroup>
          {serverMessage && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {serverMessage}
            </p>
          )}
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button
            type="submit"
            form="form-rhf-demo"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </Field>
        <p className="ml-auto text-sm text-zinc-500">
          Need an account?{" "}
          <Link
            href="/register"
            className="font-medium text-zinc-950 underline underline-offset-4"
          >
            Register
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
