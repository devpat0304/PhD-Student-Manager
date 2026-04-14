"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/supabase/superBaseClient";
import { validateUTAEmail } from "@/lib/utils";

export function SignupForm({ className, ...props }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    program: "",
    researchInterests: "",
    labId: "",
  });
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [labs, setLabs] = useState([]);

  useEffect(() => {
    loadLabs();
  }, []);

  const loadLabs = async () => {
    try {
      const { data, error } = await supabase
        .from("labs")
        .select("id, name, location")
        .order("name");

      if (!error && data) {
        setLabs(data);
      }
    } catch (error) {
      console.error("Error loading labs:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (value) => {
    setRole(value);
  };

  const handleProgramChange = (value) => {
    setFormData((prev) => ({ ...prev, program: value }));
  };

  const handleLabChange = (value) => {
    setFormData((prev) => ({ ...prev, labId: value }));
  };
  
  const checkPasswordMatch = () => {
    return formData.password === formData.confirmPassword;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Validation
      if (!formData.name || !formData.email || !formData.password) {
        setError("Please fill in all required fields");
        return;
      }

      if (!checkPasswordMatch()) {
        setError("Passwords do not match!");
        return;
      }

      if (formData.password.length < 8) {
        setError("Password must be at least 8 characters long");
        return;
      }

      if (!validateUTAEmail(formData.email)) {
        setError("Please use your UTA email address (@uta.edu or @mavs.uta.edu)");
        return;
      }
      


      // Signup with Supabase
// Inside handleFormSubmit, before calling supabase.auth.signUp
const safeName = formData.name?.trim() || "Unnamed";

console.log("Sending signup payload:", {
  email: formData.email,
  password: formData.password,
  user_metadata: {
    name: formData.name,
    role: role,
    program: formData.program,
    researchInterests: formData.researchInterests,
  },
});


const { data, error: signupError } = await supabase.auth.signUp({
  email: formData.email,
  password: formData.password,
  options: {
    data: {
      full_name: safeName,
      role: role || "student",
      program: formData.program || "",
      researchInterests: formData.researchInterests || "",
    },
  },
});


      if (signupError) {
        // Provide specific error messages
        if (signupError.message.includes("User already registered")) {
          setError("An account with this email already exists. Please login instead.");
        } else if (signupError.message.includes("Password should be at least")) {
          setError("Password must be at least 6 characters long");
        } else if (signupError.message.includes("Email rate limit exceeded")) {
          setError("Too many signup attempts. Please try again later.");
        } else {
          setError(signupError.message || "Signup failed. Please try again.");
        }
        return;
      }

      // Check if user already exists (Supabase security feature)
      // When email exists, Supabase returns success but with identities: []
      if (data?.user && data.user.identities && data.user.identities.length === 0) {
        setError("An account with this email already exists. Please login instead.");
        return;
      }

      // Success - show toast and redirect to login
      toast.success("Account created successfully!", {
        description: "Please check your email to verify your account.",
        duration: 5000,
      });

      // Redirect after a short delay to allow user to see the toast
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } catch (error) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Sign Up for an account</CardTitle>
          <CardDescription>
            Enter your details below to create your account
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
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  placeholder="John Doe"
                  required
                  onChange={handleChange}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="email">UTA Email</Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  placeholder="e.g., john.doe@uta.edu"
                  required
                  onChange={handleChange}
                />
                <div className="text-xs text-muted-foreground">
                  Must use your UTA email address (@uta.edu or @mavs.uta.edu)
                </div>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  required
                  onChange={handleChange}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  required
                  onChange={handleChange}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="role">Role</Label>
                <Select
                  id="role"
                  defaultValue="student"
                  value={role}
                  onValueChange={handleRoleChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="supervisor">Supervisor/Faculty</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-3">
                <Label htmlFor="lab">Lab Assignment</Label>
                <Select value={formData.labId || "none"} onValueChange={(value) => handleLabChange(value === "none" ? "" : value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your lab" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Lab (will be assigned later)</SelectItem>
                    {labs.map((lab) => (
                      <SelectItem key={lab.id} value={lab.id}>
                        {lab.name} {lab.location && `- ${lab.location}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="text-xs text-muted-foreground">
                  Select the lab you will be working in
                </div>
              </div>

              {role === "student" && (
                <div className="grid gap-3">
                  <Label htmlFor="program">Program</Label>
                  <Select value={formData.program} onValueChange={handleProgramChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your program" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phd">PhD</SelectItem>
                      <SelectItem value="masters">Master's (MS/ME)</SelectItem>
                      <SelectItem value="undergrad">Undergraduate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid gap-3">
                <Label htmlFor="researchInterests">Research Interests</Label>
                <Input
                  id="researchInterests"
                  name="researchInterests"
                  type="text"
                  placeholder="e.g., Machine Learning, Computer Vision, Database Systems"
                  value={formData.researchInterests}
                  onChange={handleChange}
                />
                <div className="text-xs text-muted-foreground">
                  {role === "student" ? "Your research areas of interest" : "Your research supervision areas"}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating account..." : "Sign Up"}
                </Button>
              </div>
            </div>
            <div className="mt-4 text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline underline-offset-4">
                Log in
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