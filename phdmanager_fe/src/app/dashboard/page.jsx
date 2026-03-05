"use client"
// import { AppSidebar } from "@/components/app-sidebar"
// import { ChartAreaInteractive } from "@/components/chart-area-interactive"
// import { DataTable } from "@/components/data-table"
// import { SectionCards } from "@/components/section-cards"
// import { SiteHeader } from "@/components/site-header"
import { fetchClasses } from "../api/classes";
import { getReports, getPapers, getExpenses } from '@/backend/repositories/docRepository';
import { fetchWorkItems } from "../api/work_items";
import { fetchServerReservations } from "../api/server_reservations";
import { fetchReservations as fetchEquipmentReservations } from "../api/equipment_reservations";
import { IconDatabase } from "@tabler/icons-react";

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import * as React from "react";
import { supabase } from "@/supabase/superBaseClient"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function Page() {

  const [user, setUser] = React.useState({
    name: "",
    email: "",
  });
  const [dashboardLoading, setDashboardLoading] = React.useState(false);

  // main dashboard data
  const [classes, setClasses] = React.useState([]);
  const [reports, setReports] = React.useState([]);
  
  const [year, setYear] = React.useState(new Date().getFullYear());
  const [semester, setSemester] = React.useState("Spring");

  // counter data
  const [totalReports, setTotalReports] = React.useState(0);
  const [approvedReports, setApprovedReports] = React.useState(0);
  const [underReviewReports, setUnderReviewReports] = React.useState(0);
  const [papers, setPapers] = React.useState([]);
  const [totalPapers, setTotalPapers] = React.useState(0);
  const [acceptedPapers, setAcceptedPapers] = React.useState(0);
  const [underReviewPapers, setUnderReviewPapers] = React.useState(0);
  const [inProgressWorkItems, setInProgressWorkItems] = React.useState([]);
  const [workItemCount, setWorkItemCount] = React.useState(0);
  const [navItems, setNavItems] = React.useState([]);
  const [totalExpenses, setTotalExpenses] = React.useState(0);
  const [pendingExpenses, setPendingExpenses] = React.useState(0);
  const [approvedExpenses, setApprovedExpenses] = React.useState(0);
  const [userId, setUserId] = React.useState(null);
  const [upcomingServerReservations, setUpcomingServerReservations] = React.useState([]);
  const [upcomingEquipmentReservations, setUpcomingEquipmentReservations] = React.useState([]);

  const loadClasses = async() => {
      try{
          const data = await fetchClasses(year, semester);
          setClasses(data);
      }catch(error){
          setClasses([]);
          console.error("Error fetching classes:", error);
      }
  }

  const fetchReports = async () => {
    const result = await getReports()
    if (result.success) {
      // Map database fields to component fields
      const mappedReports = result.data.map(r => ({
        id: r.id,
        title: r.title,
        type: r.report_type,
        submissionDate: r.submission_date ? new Date(r.submission_date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : '',
        submissionDateRaw: r.submission_date, // Keep raw date for editing
        status: r.status,
        authors: r.authors,
        summary: r.summary,
        fileName: r.file_name,
        authorId: r.author_id,
        authorName: r.authorName || r.profiles?.full_name || 'Unknown',
        coAuthorIds: r.co_author_ids || [] // Map co-author IDs from database
      })) 

      setTotalReports(mappedReports.length);
      setApprovedReports(mappedReports.filter(r => r.status === 'approved').length);
      setUnderReviewReports(mappedReports.filter(r => r.status === 'under-review' || r.status === 'submitted').length);
      setReports(mappedReports)
    } else {
      console.error('Error fetching reports:', result.error)
    }
  }

  const loadPapers = async () => {
    const { success, data, error } = await getPapers();
    if (success) {
      setPapers(data);
      setTotalPapers(data.length);
      setAcceptedPapers(data.filter(p => p.status === 'accepted').length);
      setUnderReviewPapers(data.filter(p => p.status === 'under-review' || p.status === 'submitted').length);
    } else {
      console.error("Error loading papers:", error);
    }
  };

  const getWorkItems = async () => {
    const res = await fetchWorkItems();
    setInProgressWorkItems(res.filter(r => r.status === 'in-progress'));
    setWorkItemCount(res.filter(r => r.status === 'in-progress').length);
  }

  const loadExpenses = async () => {
    const result = await getExpenses();
    if (result.success) {
      const data = result.data;
      setTotalExpenses(data.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0));
      setPendingExpenses(data.filter(e => e.status === 'pending' || e.status === 'reviewing').reduce((sum, e) => sum + parseFloat(e.amount || 0), 0));
      setApprovedExpenses(data.filter(e => e.status === 'approved').reduce((sum, e) => sum + parseFloat(e.amount || 0), 0));
    }
  };

  const loadReservations = async (currentUserId) => {
    const now = new Date();
    try {
      const serverData = await fetchServerReservations();
      const myServer = serverData
        .filter(r => r.student_id === currentUserId && new Date(r.end_time) > now)
        .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
      setUpcomingServerReservations(myServer);
    } catch (e) {
      console.error("Error fetching server reservations:", e);
    }
    try {
      const equipData = await fetchEquipmentReservations();
      const myEquip = equipData
        .filter(r => r.student_id === currentUserId && new Date(r.end_time) > now)
        .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
      setUpcomingEquipmentReservations(myEquip);
    } catch (e) {
      console.error("Error fetching equipment reservations:", e);
    }
  };

  async function getUserDashboard(currentUserId) {
    await loadClasses();
    await fetchReports();
    await loadPapers();
    await getWorkItems();
    await loadExpenses();
    await loadReservations(currentUserId);
  }


  React.useEffect(() => {
    async function fetchUser() {
      setDashboardLoading(true);
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();

      if (supabaseUser) {
        setUserId(supabaseUser.id);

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
              ...navItems,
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
        getUserDashboard(supabaseUser.id);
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

        <div className="p-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 items-stretch">
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Upcoming Courses</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {classes.length} Total Courses
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>{semester} {year}</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/classes"}
                >
                  Manage Courses
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Reports</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {totalReports} Total Reports
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>{approvedReports} Reports Approved</div>
                  <div>{underReviewReports} Reports Under Review</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/reports"}
                >
                  View Reports
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Papers</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {totalPapers} Total Papers
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>{acceptedPapers} Papers Accepted</div>
                  <div>{underReviewPapers} Papers Under Review</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/papers"}
                >
                  View Papers
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Work Items</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {workItemCount} In Progress
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  {inProgressWorkItems.slice(0, 3).map((item) => (
                    <div key={item.id}>{item.title}</div>
                  ))}
                  {inProgressWorkItems.length === 0 && <div>No items in progress</div>}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/kanban"}
                >
                  View Kanban
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Travel & Reimbursements</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  ${totalExpenses.toFixed(2)} Total
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>${approvedExpenses.toFixed(2)} Approved</div>
                  <div>${pendingExpenses.toFixed(2)} Pending Review</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/travelreimb"}
                >
                  View Reimbursements
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Server Reservations</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {upcomingServerReservations.length} Upcoming
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  {upcomingServerReservations.length > 0 ? (
                    <>
                      <div>Next: {new Date(upcomingServerReservations[0].start_time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                      {upcomingServerReservations[0].purpose && <div>{upcomingServerReservations[0].purpose}</div>}
                    </>
                  ) : (
                    <div>No upcoming reservations</div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/server-reservations"}
                >
                  {upcomingServerReservations.length > 0 ? "View Reservations" : "New Reservation"}
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="group transition-all duration-300 h-full">
            <Card className="h-full @container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Equipment Reservations</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {upcomingEquipmentReservations.length} Upcoming
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  {upcomingEquipmentReservations.length > 0 ? (
                    <>
                      <div>Next: {new Date(upcomingEquipmentReservations[0].start_time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                      {upcomingEquipmentReservations[0].notes && <div>{upcomingEquipmentReservations[0].notes}</div>}
                    </>
                  ) : (
                    <div>No upcoming reservations</div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex justify-center w-1/2"
                  onClick={() => window.location.href = "/equipment-reservations"}
                >
                  {upcomingEquipmentReservations.length > 0 ? "View Reservations" : "New Reservation"}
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
