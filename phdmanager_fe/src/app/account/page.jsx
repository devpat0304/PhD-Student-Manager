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
import { Spinner } from "@/components/ui/spinner";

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
        // Fetch profile data including full_name and role
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

        const data = {
          // Use full_name from profiles table (same source as sidebar)
          name: profile?.full_name || user.user_metadata?.name || "",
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
      // Update auth user metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          name: userData.name,
          // Role should NOT be editable by users
          program: userData.program,
          researchInterests: userData.researchInterests,
        }
      });

      if (authError) throw authError;

      // Also update profiles table so sidebar shows the correct name
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error: profileError } = await supabase
          .from("profiles")
          .update({ full_name: userData.name })
          .eq("id", user.id);

        if (profileError) {
          console.error("Error updating profile name:", profileError);
          // Don't throw - auth update succeeded, just log the profile error
        }

        // If name changed, update all work items where this user is assigned
        const oldName = originalData.name;
        const newName = userData.name;
        if (oldName && newName && oldName !== newName) {
          // Find all work items where assignee_name contains the old name
          const { data: workItems, error: fetchError } = await supabase
            .from("work_items")
            .select("id, assignee_name")
            .ilike("assignee_name", `%${oldName}%`);

          if (!fetchError && workItems && workItems.length > 0) {
            // Update each work item, replacing old name with new name
            for (const item of workItems) {
              const updatedAssigneeName = item.assignee_name
                .split(",")
                .map((name) => name.trim() === oldName ? newName : name.trim())
                .join(", ");

              await supabase
                .from("work_items")
                .update({ assignee_name: updatedAssigneeName })
                .eq("id", item.id);
            }
          }
        }
      }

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
        <div className="flex flex-col items-center gap-3">
          <Spinner className="size-12" aria-label="loading-profile"/>
          <p className="text-xl">Loading profile...</p>
        </div>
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
