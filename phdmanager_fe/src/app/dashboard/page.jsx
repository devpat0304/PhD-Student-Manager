"use client"
import { AppSidebar } from "@/components/app-sidebar"
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import * as React from "react";
import { supabase } from "@/supabase/superBaseClient"
import data from "./data.json"
import { Badge } from "@/components/ui/badge"

export default function Page() {

  const [user, setUser] = React.useState({
    name: "Loading...",
    email: "",
  });

  React.useEffect(() => {
    async function fetchUser() {
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();

      if (supabaseUser) {
        // Fetch user profile from profiles table
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", supabaseUser.id)
          .single();

        if (profile) {
          // Use name from profiles table
          setUser({
            name: profile.full_name || supabaseUser.email?.split('@')[0] || "User",
            email: supabaseUser.email || "",
          });

          // Filter nav items based on role
          if (profile.role === "supervisor") {
            setNavItems([
              ...data.navMain,
              {
                title: "Lab Management",
                url: "lab-management",
                icon: IconDatabase,
              },
            ]);
          }
        } else {
          // Fallback if no profile exists
          setUser({
            name: supabaseUser.email?.split('@')[0] || "User",
            email: supabaseUser.email || "",
          });
        }
      }
    }

    fetchUser();
  }, []);

  return (
    <div className="@container/main flex flex-1 flex-col gap-2 p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-bold p-3">Welcome, {user.name}!</h1>

        <div className="p-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="@container/card shadow-xl">
        <CardHeader>
          <CardDescription>Total Revenue</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            $1,250.00
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              +12.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Trending up this month
          </div>
          <div className="text-muted-foreground">
            Visitors for the last 6 months
          </div>
        </CardFooter>
          </Card>
        </div>
    </div>
  );
}
