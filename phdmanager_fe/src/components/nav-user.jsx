"use client"

import { useState, useEffect } from "react"
import {
  IconDotsVertical,
  IconLogout,
  IconNotification,
  IconUserCircle,
  IconBuilding,
  IconUsers,
} from "@tabler/icons-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import { supabase } from "@/supabase/superBaseClient"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function NavUser({
  user
}) {
  const { isMobile } = useSidebar()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [labInfo, setLabInfo] = useState(null)
  const [supervisors, setSupervisors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchUserDetails() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()

        if (!authUser) {
          setLoading(false)
          return
        }

        // Fetch user profile
        console.log("Fetching profile for auth user:", authUser.id, authUser.email)
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single()

        console.log("Profile fetch result:", { profile, profileError })

        // Check if error is actually meaningful (not empty object)
        if (profileError && Object.keys(profileError).length > 0) {
          console.error("Error fetching profile:", profileError)
          console.error("Full error:", JSON.stringify(profileError, null, 2))
          setLoading(false)
          return
        }

        // If no profile found but no real error, just continue without lab info
        if (!profile) {
          console.log("No profile found for user")
          setLoading(false)
          return
        }

        // If user has a lab, fetch lab details separately
        if (profile?.lab_id) {
          const { data: lab, error: labError } = await supabase
            .from("labs")
            .select("id, name, location, description")
            .eq("id", profile.lab_id)
            .single()

          if (!labError && lab) {
            setLabInfo(lab)

            // Fetch supervisors from the same lab, excluding the current user
            const { data: labMembers, error: membersError } = await supabase
              .from("profiles")
              .select("id, full_name, email, role")
              .eq("lab_id", profile.lab_id)
              .eq("role", "supervisor")
              .neq("id", authUser.id)

            if (!membersError && labMembers) {
              setSupervisors(labMembers)
            }
          }
        }

        setLoading(false)
      } catch (error) {
        console.error("Error in fetchUserDetails:", error)
        setLoading(false)
      }
    }

    fetchUserDetails()
  }, [])

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)

      const { error } = await supabase.auth.signOut()

      if (error) {
        toast.error("Failed to logout. Please try again.")
        return
      }

      toast.success("Logged out successfully")

      // Redirect to login page
      setTimeout(() => {
        window.location.href = '/login'
      }, 500)
    } catch (error) {
      toast.error("An error occurred during logout")
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
              </div>
              <IconDotsVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}>
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {!loading && labInfo && (
              <>
                <div className="px-2 py-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <IconBuilding className="h-3 w-3" />
                    <span className="font-medium">Lab</span>
                  </div>
                  <div className="pl-5 text-xs">
                    <div className="font-medium text-foreground">{labInfo.name}</div>
                    {labInfo.location && (
                      <div className="text-muted-foreground">{labInfo.location}</div>
                    )}
                  </div>
                </div>
                {supervisors.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                        <IconUsers className="h-3 w-3" />
                        <span className="font-medium">Supervisors</span>
                      </div>
                      <div className="pl-5 space-y-1">
                        {supervisors.map((supervisor) => (
                          <div key={supervisor.id} className="text-xs">
                            <div className="font-medium text-foreground">{supervisor.full_name}</div>
                            <div className="text-muted-foreground">{supervisor.email}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <DropdownMenuSeparator />
              </>
            )}

            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push('/account')} className="cursor-pointer">
                <IconUserCircle />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <IconNotification />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="cursor-pointer"
            >
              <IconLogout />
              {isLoggingOut ? "Logging out..." : "Log out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
