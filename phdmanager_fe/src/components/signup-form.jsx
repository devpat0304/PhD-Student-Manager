"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
import { signupUser } from "@/app/api/auth.js"

"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
import { signupUser } from "@/app/api/auth.js"

export function SignupForm({ className, ...props }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    program: "",
    researchInterests: "",
  });
  const [role, setRole] = useState("student");

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log(name, value);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleRoleChange = (value) => {
    setRole(value);
    console.log("Selected role:", value);
  };

  const handleProgramChange = (value) => {
    setFormData((prev) => ({ ...prev, program: value }));
    console.log("Selected program:", value);
  };
  
  const checkPasswordMatch = () => {
    return formData.password === formData.confirmPassword;
  };

  const validateUTAEmail = () => {
    return formData.email.endsWith('@uta.edu') || formData.email.endsWith('@mavs.uta.edu');
  };
  
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!checkPasswordMatch()) {
      alert("Passwords do not match!");
      return;
    }
    if (!validateUTAEmail()) {
      alert("Please use your UTA email address (@uta.edu or @mavs.uta.edu)");
      return;
    }
    
    try {
      await signupUser(formData, role);
      console.log("Form submitted:", { ...formData, role });
    } catch (error) {
      console.error("Error:", error);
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
          <form>
            <div className="flex flex-col gap-6">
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
                  onClick={handleFormSubmit}
                >
                  Sign Up
                </Button>
              </div>
            </div>
            <div className="mt-4 text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline underline-offset-4">
                Log in
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
