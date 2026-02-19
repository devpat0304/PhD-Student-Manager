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
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function Page() {

  const [user, setUser] = React.useState({
    name: "",
    email: "",
  });
  const [dashboardLoading, setDashboardLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchUser() {
      setDashboardLoading(true);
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
        setDashboardLoading(false);
      }
    }

    fetchUser();
  }, []);

  return (
    <div className="@container/main flex flex-1 flex-col gap-2 p-4 md:p-6 lg:p-8">
      {dashboardLoading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <span className="text-lg">Loading Dashboard...</span>
          <Spinner className="size-8" />
        </div>
      ) : (
        <>
          <h1 className="text-3xl font-bold p-3">Welcome, {user.name}!</h1>

        <div className="p-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Upcoming Courses</CardDescription>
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
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/classes"}
                >
                  Manage Courses
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Reports</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Reports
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
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>n Reports Approved</div>
                  <div>n Reports Under Review</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/reports"}
                >
                  View Reports
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Papers</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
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
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>n Papers Accepted</div>
                  <div>n Papers Under Review</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/papers"}
                >
                  View Papers
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Work Items in Progress</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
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
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>n Papers Accepted</div>
                  <div>n Papers Under Review</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/kanban"}
                >
                  View All Work Items
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Travel & Reimbursements</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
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
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>n Papers Accepted</div>
                  <div>n Papers Under Review</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/papers"}
                >
                  View Papers
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Server reservations</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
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
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>No current reservations.</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/server-reservations"}
                >
                  Start New Reservation
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Equipment reservations</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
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
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>Reserved until 5pm CT today</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/3"
                  onClick={() => window.location.href = "/equipment-reservations"}
                >
                  Start New Reservation
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
        </>
      )}
    </div>
  );
}
