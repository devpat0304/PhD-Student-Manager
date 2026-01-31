"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/supabase/superBaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { toast } from "sonner";

export default function AccountPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    role: "",
    program: "",
    researchInterests: "",
  });
  const [originalData, setOriginalData] = useState({
    name: "",
    email: "",
    role: "",
    program: "",
    researchInterests: "",
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Fetch role from profiles table (read-only)
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        const data = {
          name: user.user_metadata?.name || "",
          email: user.email || "",
          role: profile?.role || "", // Role from profiles table (read-only)
          program: user.user_metadata?.program || "",
          researchInterests: user.user_metadata?.researchInterests || "",
        };
        setUserData(data);
        setOriginalData(data);
      }
    } catch (error) {
      toast.error("Failed to load user data");
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };


  const handleProgramChange = (value) => {
    setUserData((prev) => ({ ...prev, program: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          name: userData.name,
          // Role should NOT be editable by users
          program: userData.program,
          researchInterests: userData.researchInterests,
        }
      });

      if (error) throw error;

      toast.success("Profile updated successfully!");
      setEditing(false);
      setOriginalData(userData);

      // Refresh the page to update the sidebar
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      toast.error("Failed to update profile");
      console.error("Error updating profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setUserData(originalData);
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Account Settings</h1>
          <p className="text-muted-foreground mt-2">
            Manage your profile information and preferences
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6">
            {/* Profile Information Card */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>
                      Update your personal details and research information
                    </CardDescription>
                  </div>
                  {!editing && (
                    <Button onClick={() => setEditing(true)} variant="outline">
                      Edit Profile
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  {editing ? (
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={userData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-2 border rounded">
                      <span>{userData.name || "Not set"}</span>
                    </div>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={userData.email}
                    disabled
                    className="bg-muted cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Input
                    id="role"
                    name="role"
                    type="text"
                    value={userData.role}
                    disabled
                    className="bg-muted cursor-not-allowed capitalize"
                  />
                  <p className="text-xs text-muted-foreground">
                    Role cannot be changed
                  </p>
                </div>

                {userData.role === "student" && (
                  <div className="grid gap-2">
                    <Label htmlFor="program">Program</Label>
                    {editing ? (
                      <Select value={userData.program} onValueChange={handleProgramChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your program" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="phd">PhD</SelectItem>
                          <SelectItem value="masters">Master's (MS/ME)</SelectItem>
                          <SelectItem value="undergrad">Undergraduate</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="flex items-center gap-2 p-2 border rounded">
                        <span className="capitalize">{userData.program || "Not set"}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="researchInterests">Research Interests</Label>
                  {editing ? (
                    <Input
                      id="researchInterests"
                      name="researchInterests"
                      type="text"
                      value={userData.researchInterests}
                      onChange={handleChange}
                      placeholder="e.g., Machine Learning, Computer Vision, Database Systems"
                    />
                  ) : (
                    <div className="flex items-center gap-2 p-2 border rounded">
                      <span>{userData.researchInterests || "Not set"}</span>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {userData.role === "student"
                      ? "Your research areas of interest"
                      : "Your research supervision areas"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            {editing && (
              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
