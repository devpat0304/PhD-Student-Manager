"use client";
import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "@/backend/repositories/authRepository";
import { validateUTAEmail } from "@/lib/utils";

export default function Page() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleReset(email) {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      // TODO: Uncomment when ready to enforce UTA email validation
      // if (!validateUTAEmail(email)) {
      //   setError("Please use your UTA email address (@uta.edu or @mavs.uta.edu)");
      //   return;
      // }

      await sendPasswordResetEmail(email);
      setSuccess("Password reset email sent! Please check your inbox.");
    } catch (error) {
      // Provide specific error messages
      if (error.message.includes("Email not found")) {
        setError("No account found with this email address.");
      } else if (error.message.includes("Email rate limit exceeded")) {
        setError("Too many reset attempts. Please try again later.");
      } else {
        setError(error.message || "Failed to send password reset email. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <div className="mb-4">
        <Link
          href="/login"
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
        >
          ← Back to Login
        </Link>
      </div>
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <p className="text-sm text-muted-foreground">
        Enter your email and we'll send a reset link.
      </p>
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const email = e.target.email.value;
          handleReset(email);
        }}
      >
        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-600 border border-green-200">
            {success}
          </div>
        )}
        <input
          type="email"
          name="email"
          placeholder="e.g., john.doe@example.com"
          className="w-full rounded-md border p-2"
          required
          disabled={isLoading}
        />
        <button
          type="submit"
          className="w-full rounded-md border p-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          {isLoading ? "Sending..." : "Send reset link"}
        </button>
      </form>
    </main>
  );
}