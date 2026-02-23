"use client"
// import { AppSidebar } from "@/components/app-sidebar"
// import { ChartAreaInteractive } from "@/components/chart-area-interactive"
// import { DataTable } from "@/components/data-table"
// import { SectionCards } from "@/components/section-cards"
// import { SiteHeader } from "@/components/site-header"
import { fetchClasses } from "../api/classes";
import { getReports } from '@/backend/repositories/docRepository';
import { getPapers } from "@/backend/repositories/docRepository";
import { fetchWorkItems } from "../api/work_items";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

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

  const loadClasses = async() => {
      setDashboardLoading(true);
      try{
          const data = await fetchClasses(year, semester);
          setClasses(data);
      }catch(error){
          setClasses([]);
          console.error("Error fetching classes:", error);
      }finally{
          setDashboardLoading(false);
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

      setTotalReports(reports.length);
      setApprovedReports(reports.filter(r => r.status === 'approved').length);
      setUnderReviewReports(reports.filter(r => r.status === 'under-review' || r.status === 'submitted').length);
      setReports(mappedReports)
    } else {
      console.error('Error fetching reports:', result.error)
    }
  }

  const loadPapers = async () => {
    setDashboardLoading(true);
    const { success, data, error } = await getPapers();
    if (success) {
      setPapers(data);
      setTotalPapers(papers.length);
      setAcceptedPapers(papers.filter(p => p.status === 'accepted').length);
      setUnderReviewPapers(papers.filter(p => p.status === 'under-review' || p.status === 'submitted').length);
    } else {
      console.error("Error loading papers:", error);
    }
    setDashboardLoading(false);
  };

  const getWorkItems = async () => {
    const res = await fetchWorkItems();
    setInProgressWorkItems(res.filter(r => r.status === 'in-progress'));
    setWorkItemCount(res.filter(r => r.status === 'in-progress').length);
  }

  async function getUserDashboard() {
    await loadClasses();
    await fetchReports();
    await loadPapers();
  }

function TaskCard({ task, columnId, index, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "task",
      columnId,
      index,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priority = priorityStyles[task.priority] ?? priorityStyles.medium;
  const dueDateLabel = formatDueDate(task.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`border-border/60 hover:border-primary/40 focus-within:border-primary/40 focus-within:shadow-md rounded-lg border bg-card/50 p-4 shadow-sm transition-all duration-200 cursor-grab active:cursor-grabbing select-none ${
        isDragging ? "border-primary/60 shadow-xl opacity-90 scale-[1.02] rotate-1" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-sm font-medium leading-tight">{task.title}</p>
        </div>
        <div className="flex gap-1 items-center" onPointerDown={(e) => e.stopPropagation()}>
          <Badge variant={priority.variant} className="uppercase tracking-wide">
            {priority.label}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 cursor-pointer"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(task);
                }}
              >
                <Pencil className="h-3 w-3 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                }}
                className="text-destructive"
              >
                <Trash2 className="h-3 w-3 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {dueDateLabel ? <span>Due {dueDateLabel}</span> : <span>No due date</span>}
        {(task.assignees?.length > 0 || task.assignee) && (
          <>
            <span>•</span>
            {task.assignees?.length > 0 ? (
              task.assignees.map((name) => (
                <Badge key={name} variant="outline" className="text-[11px]">
                  {name}
                </Badge>
              ))
            ) : task.assignee ? (
              <Badge variant="outline" className="text-[11px]">
                {task.assignee}
              </Badge>
            ) : null}
          </>
        )}
      </div>
      {task.tags?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {task.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-[11px]">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function KanbanColumn({ column, tasks, onAddTask, onEditTask, onDeleteTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      columnId: column.id,
    },
  });

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base font-semibold">{column.title}</CardTitle>
          <Badge variant="secondary" className="rounded-full">
            {tasks.length}
          </Badge>
        </div>
        <CardDescription>{column.description}</CardDescription>
        <CardAction>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onAddTask}
              aria-label={`Add task to ${column.title}`}
            >
              <PlusIcon className="size-4" />
            </Button>
          </DialogTrigger>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pb-6">
        <SortableContext
          id={column.id}
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          <div
            ref={setNodeRef}
            className={`flex flex-1 flex-col gap-3 ${
              isOver ? "rounded-lg border border-dashed border-primary/50 bg-muted/40" : ""
            }`}
          >
            {tasks.length ? (
              tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  columnId={column.id}
                  index={index}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))
            ) : (
              <div className="border-border/50 text-muted-foreground mx-1 flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-muted/40 py-10 text-sm">
                <span>No tasks here yet.</span>
                <span>Use the + button to create one.</span>
              </div>
            )}
          </div>
        </SortableContext>
      </CardContent>
    </Card>
  );
}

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
    getUserDashboard();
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
            <Card className="@container/card  shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Upcoming Courses</CardDescription>
              </CardHeader>
                {classes.length > -1 ? (
                  <CardContent>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                      {classes.length} Total Courses
                    </CardTitle>
                  
                  </CardContent>
                  ) : (<CardContent>No courses found</CardContent>)}
                  <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="text-muted-foreground">
                      {}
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
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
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
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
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
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardContent className="flex flex-1 flex-col pb-6">
                <SortableContext
                  id="in-progress"
                  items={inProgressWorkItems.map((wi) => wi.id)}
                  strategy={verticalListSortingStrategy}
                >
          <div className="grid gap-4 px-4 pb-6 md:grid-cols-2 xl:grid-cols-4 lg:px-6">
            {inProgressWorkItems.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn[column.id] ?? []}
                onAddTask={() => handleAddButtonClick(column.id)}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>
                </SortableContext>
              </CardContent>
            </Card>
          </div>
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Travel & Reimbursements</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>n Papers Accepted</div>
                  <div>n Papers Under Review</div>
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
          <div className="group transition-all duration-300">
            <Card className="@container/card shadow-xl cursor-pointer transform translate-y-2 transition-transform duration-300 group-hover:-translate-y-4">
              <CardHeader>
                <CardDescription>Server reservations</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  n Total Papers
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>No current reservations.</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/2"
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
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="grid grid-rows gap-2 text-muted-foreground">
                  <div>Reserved until 5pm CT today</div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="cursor-pointer flex justify-center w-1/2"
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
