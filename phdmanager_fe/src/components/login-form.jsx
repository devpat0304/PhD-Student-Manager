"use client";
import { useState } from "react";
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { loginUser } from "@/app/api/auth";
import { validateUTAEmail } from "@/lib/utils";
export function LoginForm({className, ...props}) {
  const [formData, setFormData] = useState({
      email: "",
      password: ""
    });
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (formData.email === "" || formData.password === "") {
        setError("Email and password are required");
        return;
      }
      // TODO UNCOMMENT, WILL BE USED IN FUTURE, NEED TO MAKE A SUPERVISOR ACC
      // if (!validateUTAEmail(formData.email)) {
      //   setError("Please use your UTA email address (@uta.edu or @mavs.uta.edu)");
      //   return;
      // }

      // Call the login API route
      const response = await loginUser(formData.email, formData.password, rememberMe);

      // Success - redirect to dashboard
      window.location.href = '/dashboard';
    } catch (error) {
      // Error handling - the error message is already formatted from the API
      setError(error.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleFormSubmit}>
            <div className="flex flex-col gap-6">
              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              <div className="grid gap-3">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g., john.doe@example.com"
                  required
                />
                {/* TODO: Uncomment when ready to enforce UTA email validation */}
                {/* <div className="text-xs text-muted-foreground">
                  Use your UTA email address (@uta.edu or @mavs.uta.edu)
                </div> */}
              </div>
              <div className="grid gap-3">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                    Forgot your password?
                  </Link>
                </div>
                <Input 
                  id="password" 
                  name="password"
                  type="password" 
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="rememberMe" className="text-sm font-normal">
                  Remember me
                </Label>
              </div>

              <div className="flex flex-col gap-3">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </div>
            </div>
            <div className="mt-4 text-center text-sm">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="underline underline-offset-4">
                Sign up
              </Link>
            </div>
            {/* <div className="mt-2 text-center text-sm">
              <Link href="/dashboard" className="w-full">
                  <Button variant="ghost" className="w-full cursor-pointer" size="sm">
                    View Demo Dashboard
                  </Button>
              </Link>
            </div> */}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
