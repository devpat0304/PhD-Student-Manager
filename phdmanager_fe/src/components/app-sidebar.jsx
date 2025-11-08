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
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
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
      url: "serverrez",
      icon: IconDatabase,
    },
    {
      title: "Lab Equipment Reservations",
      url: "labeqrez",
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
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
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

  React.useEffect(() => {
    async function fetchUser() {
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();

      if (supabaseUser) {
        // Extract name from email (part before @)
        const emailUsername = supabaseUser.email?.split('@')[0] || "User";
        // Format name: capitalize first letter and replace dots/underscores with spaces
        const formattedName = emailUsername
          .replace(/[._]/g, ' ')
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        setUser({
          name: supabaseUser.user_metadata?.name || formattedName,
          email: supabaseUser.email || "",
        });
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
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
