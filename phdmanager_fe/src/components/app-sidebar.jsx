"use client"

import * as React from "react"
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconInnerShadowTop,
  IconListDetails,
  IconReport,
  IconUsers,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Icon } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/supabase/superBaseClient"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "dashboard",
      icon: IconDashboard,
    },
    {
      title: "Classes",
      url: "classes",
      icon: IconListDetails,
    },
    {
      title: "Reports",
      url: "reports",
      icon: IconFolder,
    },
    {
      title: "Papers",
      url: "papers",
      icon: IconFileWord,
    },
    {
      title: "Kanban",
      url: "kanban",
      icon: IconUsers,
    },
       {
      title: "Travel & Reimbursements",
      url: "travelreimb",
      icon: IconUsers,
    },
    {
      title: "Server Reservations",
      url: "server-reservations",
      icon: IconDatabase,
    },
    {
      title: "Equipment Reservations",
      url: "equipment-reservations",
      icon: IconReport,
    }
  ],
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [],
  documents: [
    // {
    //   name: "Server Reservations",
    //   url: "#",
    //   icon: IconDatabase,
    // },
    // {
    //   name: "Lab Equipment Reservations",
    //   url: "#",
    //   icon: IconReport,
    // },
   
  ],
};  

export function AppSidebar({
  ...props
}) {
  const [user, setUser] = React.useState({
    name: "Loading...",
    email: "",
  });
  const [userRole, setUserRole] = React.useState(null);
  const [navItems, setNavItems] = React.useState(data.navMain);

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

          setUserRole(profile.role);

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
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:!p-1.5">
              <Link href="/dashboard">
                <IconInnerShadowTop className="!size-5" />
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold">PhD Student Manager</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
