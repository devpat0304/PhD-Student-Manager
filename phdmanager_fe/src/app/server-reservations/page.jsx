"use client";
import { useState, useEffect } from "react";
import { fetchServerReservations, createServerReservation, deleteServerReservation } from "../api/server_reservations";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { format } from "date-fns";
import { Spinner } from "@/components/ui/spinner";

export default function Page() {
  const [loading, setLoading] = useState(false);
  const [selectedServer, setSelectedServer] = useState(null);
  const [serverList, setServerList] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [pendingReservation, setPendingReservation] = useState(null);
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [userRole, setUserRole] = useState(null);
  const [selectedLabMates, setSelectedLabMates] = useState([]);
  const [labMembers, setLabMembers] = useState([]);
  const [currentUserName, setCurrentUserName] = useState("");

  const hours = Array.from({ length: 24 }, (_, i) => formatHour(i));

  const loadServers = async () => {
    try {
      const { supabase } = await import("@/supabase/superBaseClient");

      // Get current user's lab_id and role
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error("No user found");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("lab_id, role, full_name")
        .eq("id", user.id)
        .single();

      if (!profile?.lab_id) {
        console.error("User has no lab assigned");
        return;
      }

      // Set user role for delete permission checking
      setUserRole(profile.role);
      setCurrentUserName(profile.full_name || "");

      // Load servers only from user's lab
      const { data, error } = await supabase
        .from("lab_servers")
        .select("*")
        .eq("lab_id", profile.lab_id)
        .order("name");

      if (error) {
        console.error("Error loading servers:", error);
        return;
      }

      setServerList(data || []);
      if (data && data.length > 0) {
        setSelectedServer(data[0].id);
      }

      // Load lab members (excluding current user) for sharing reservations
      const { data: students } = await supabase
        .from("students")
        .select("id, lab_id, profiles(full_name, email)")
        .eq("lab_id", profile.lab_id);

      if (students) {
        const membersWithNames = students
          .filter(s => s.id !== user.id) // Exclude current user
          .map(s => ({
            id: s.id,
            name: s.profiles?.full_name || 'Unknown',
            email: s.profiles?.email || ''
          }));
        setLabMembers(membersWithNames);
      }
    } catch (error) {
      console.error("Error loading servers:", error);
    }
  };

  // Load servers on mount
  useEffect(() => {
    const fetchServers = async () => {
      setLoading(true);
      await loadServers();
      setLoading(false);
    };

    fetchServers();
  }, []);

  // Load reservations when server changes
  useEffect(() => {
    if (selectedServer) {
      loadReservations();
    }
  }, [selectedServer]);

  const loadReservations = async () => {
    try {
      const data = await fetchServerReservations();
      const uiReservations = data.map(res => convertDBtoUI(res));
      setReservations(uiReservations);
    } catch (error) {
      console.error("Error loading reservations:", error);
    }
  };

  const convertDBtoUI = (dbReservation) => {
    const startDate = new Date(dbReservation.start_time);
    const endDate = new Date(dbReservation.end_time);

    // Store the date (without time) for week comparison
    const reservationDate = new Date(startDate);
    reservationDate.setHours(0, 0, 0, 0);

    return {
      id: dbReservation.id,
      server: dbReservation.server_id,
      day: format(startDate, "EEEE"),
      date: reservationDate, // Store the actual date
      startHour: startDate.getHours(),
      endHour: endDate.getHours(),
      purpose: dbReservation.purpose || "Unknown",
      dbId: dbReservation.id,
      studentName: dbReservation.student?.full_name || "Unknown User",
      studentEmail: dbReservation.student?.email || "",
      studentId: dbReservation.student_id,
      sharedWith: dbReservation.shared_with || ""
    };
  };

  const getReservationForCell = (day, hour) => {
    // Find the actual date for this day in the current week
    const dayInfo = daysOfWeek.find(d => d.name === day);
    if (!dayInfo) return null;

    const cellDate = dayInfo.dateObj;

    return reservations.find((r) => {
      if (r.server !== selectedServer) return false;
      if (r.day !== day) return false;
      if (hour < r.startHour || hour >= r.endHour) return false;

      // Check if the reservation date matches the cell date
      if (r.date && cellDate) {
        return r.date.getTime() === cellDate.getTime();
      }

      return true;
    });
  };

  const getUserColor = (studentId) => {
    const colors = [
      "bg-blue-300", "bg-green-300", "bg-purple-300", "bg-pink-300",
      "bg-yellow-300", "bg-indigo-300", "bg-red-300", "bg-teal-300"
    ];
    const hash = studentId?.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) || 0;
    return colors[hash % colors.length];
  };

  const convertUItoDateTimes = (dayName, startHour, endHour) => {
    const dayInfo = daysOfWeek.find(d => d.name === dayName);
    const date = new Date(dayInfo.dateObj);

    const startTime = new Date(date);
    startTime.setHours(startHour, 0, 0, 0);

    const endTime = new Date(date);
    endTime.setHours(endHour, 0, 0, 0);

    return { startTime, endTime };
  };

  function formatHour(hour24) {
    const suffix = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${hour12} ${suffix}`;
  }

  function startOfWeek(date) {
    const newDate = new Date(date); // Create a copy to avoid mutation
    const day = newDate.getDay(); // 0 = Sunday
    const diff = newDate.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    newDate.setDate(diff);
    newDate.setHours(0, 0, 0, 0); // Reset time to start of day
    return newDate;
  }

  const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    date.setHours(0, 0, 0, 0);
    return {
      name: format(date, "EEEE"),
      dateStr: format(date, "MMM dd, yyyy"),
      dateObj: new Date(date),
    };
  });

  const handlePrevWeek = () => {
    const newWeekStart = new Date(weekStart);
    newWeekStart.setDate(newWeekStart.getDate() - 7);
    setWeekStart(newWeekStart);
  };
  const handleNextWeek = () => {
    const newWeekStart = new Date(weekStart);
    newWeekStart.setDate(newWeekStart.getDate() + 7);
    setWeekStart(newWeekStart);
  };

  // --- Drag handlers for weekly calendar ---
  const handleMouseDownForDay = (day, hour) => {
    setDragStart({ day, hour });
  };

  const handleMouseEnterForDay = (day, hour) => {
    // Only allow vertical dragging within the same day
    if (dragStart !== null) {
      if (dragStart.day === day) {
        setDragEnd({ day, hour });
      } else {
        // Clear drag end if moving to a different day
        setDragEnd(null);
      }
    }
  };

  const handleMouseUp = () => {
    if (dragStart !== null && dragEnd !== null && dragStart.day === dragEnd.day) {
      const start = Math.min(dragStart.hour, dragEnd.hour);
      const end = Math.max(dragStart.hour, dragEnd.hour);

      // Check for conflicts with existing reservations
      const newStart = start;
      const newEnd = end + 1;

      // Get the actual date for the day being dragged
      const dayInfo = daysOfWeek.find(d => d.name === dragStart.day);
      const dragDate = dayInfo?.dateObj;

      const hasConflict = reservations.some((r) => {
        if (r.server !== selectedServer || r.day !== dragStart.day) return false;

        // Also check if the reservation is for the same date (not just same day name)
        if (r.date && dragDate) {
          if (r.date.getTime() !== dragDate.getTime()) return false;
        }

        // Check if time ranges overlap using standard interval overlap logic
        // Two intervals [a,b) and [c,d) overlap if: a < d AND c < b
        return newStart < r.endHour && r.startHour < newEnd;
      });

      if (hasConflict) {
        alert("This time slot overlaps with an existing reservation. Please choose a different time.");
        setDragStart(null);
        setDragEnd(null);
        return;
      }

      // Create pending reservation for confirmation
      setPendingReservation({
        server: selectedServer,
        day: dragStart.day,
        startHour: start,
        endHour: end + 1,
        sharedWith: currentUserName ? [currentUserName, ...selectedLabMates].join(', ') : selectedLabMates.join(', ')
      });
    }
    setDragStart(null);
    setDragEnd(null);
  };

  const handleConfirmReservation = async () => {
    if (!pendingReservation) return;

    try {
      const { startTime, endTime } = convertUItoDateTimes(
        pendingReservation.day,
        pendingReservation.startHour,
        pendingReservation.endHour
      );

      const dbReservation = await createServerReservation({
        server_id: selectedServer,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        purpose: "General Use",
        shared_with: pendingReservation.sharedWith || null
      });

      // Convert the DB reservation to UI format
      const confirmedReservation = convertDBtoUI(dbReservation);

      setReservations([...reservations, confirmedReservation]);
      setPendingReservation(null);
      setSelectedLabMates([]); // Clear lab mates selection after confirmation
      alert("Server reservation confirmed!");
    } catch (error) {
      console.error("Error saving server reservation:", error);
      alert("Failed to save reservation: " + error.message);
    }
  };

  const handleCancelReservation = () => {
    setPendingReservation(null);
  };

  const getCellClassForDay = (day, hour) => {
    // Show drag selection
    if (dragStart !== null && dragEnd !== null && dragStart.day === day) {
      const start = Math.min(dragStart.hour, dragEnd.hour);
      const end = Math.max(dragStart.hour, dragEnd.hour);
      if (hour >= start && hour <= end) return "bg-blue-200";
    }

    // Show pending reservation
    if (pendingReservation && pendingReservation.day === day) {
      if (hour >= pendingReservation.startHour && hour < pendingReservation.endHour) {
        return "bg-yellow-200 border-2 border-yellow-500";
      }
    }

    // Show confirmed reservations with user-specific colors
    const reservation = getReservationForCell(day, hour);
    if (reservation) {
      const baseColor = getUserColor(reservation.studentId);

      // Add borders to show session boundaries
      const isFirstHour = hour === reservation.startHour;
      const isLastHour = hour === reservation.endHour - 1;

      let borderClasses = "border-l-4 border-r-4";
      if (isFirstHour) borderClasses += " border-t-4 rounded-t-lg";
      if (isLastHour) borderClasses += " border-b-4 rounded-b-lg";

      // Use a darker shade for the border based on the background color
      const borderColor = baseColor.replace("300", "600");

      return `${baseColor} ${borderClasses} ${borderColor.replace("bg-", "border-")}`;
    }

    return "bg-white hover:bg-blue-50";
  };

  const handleDeleteReservation = async (reservation) => {
    if (!confirm(`Delete reservation for ${reservation.day}, ${formatHour(reservation.startHour)} - ${formatHour(reservation.endHour)}?`)) {
      return;
    }

    try {
      await deleteServerReservation(reservation.dbId);
      setReservations(prev => prev.filter(r => r.id !== reservation.id));
      alert("Reservation deleted successfully!");
    } catch (error) {
      console.error("Error deleting reservation:", error);
      alert("Failed to delete reservation: " + error.message);
    }
  };

  const handleClearAllReservations = async () => {
    // Only clear reservations for the currently selected server
    const serverReservations = reservations.filter(r => r.server === selectedServer && r.dbId);

    if (serverReservations.length === 0) {
      alert("No reservations to clear for this server.");
      return;
    }

    if (!confirm(`Delete all ${serverReservations.length} reservations for ${serverList.find(s => s.id === selectedServer)?.name}?`)) {
      return;
    }

    try {
      // Delete each reservation from the database
      for (const reservation of serverReservations) {
        await deleteServerReservation(reservation.dbId);
      }
      // Update local state
      setReservations(prev => prev.filter(r => r.server !== selectedServer));
      alert("All reservations cleared successfully!");
    } catch (error) {
      console.error("Error clearing reservations:", error);
      alert("Failed to clear some reservations: " + error.message);
      // Reload to get current state
      loadReservations();
    }
  };

  // Filter reservations by selected server AND current week
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const checkedOutServers = reservations.filter((r) => {
    if (r.server !== selectedServer) return false;
    if (!r.date) return false;
    // Check if reservation date is within the current week
    return r.date >= weekStart && r.date < weekEnd;
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Server Reservations</h1>
          <p className="text-muted-foreground">
            This panel allows students (users) to reserve and manage shared
            servers by time slot.
          </p>
        </div>
      </div>

      {/* Server Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Server</CardTitle>
          <CardDescription>
            Choose a server before making a reservation.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 items-center">
          <Select value={selectedServer} onValueChange={setSelectedServer}>
            <SelectTrigger className="w-[250px]">
              {loading ? <Spinner /> : <SelectValue placeholder="Select server" />}
            </SelectTrigger>
            <SelectContent>
              {serverList.map((sv) => (
                <SelectItem key={sv.id} value={sv.id}>
                  {sv.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Lab Mates Multi-Select */}
          <div className="flex-1 min-w-[250px]">
            <div className="space-y-2">
              {selectedLabMates.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {selectedLabMates.map((name) => (
                    <Badge key={name} variant="secondary" className="flex items-center gap-1 pr-1">
                      {name}
                      <button
                        type="button"
                        onClick={() => setSelectedLabMates(selectedLabMates.filter(n => n !== name))}
                        className="ml-1 hover:bg-muted rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <Select
                value=""
                onValueChange={(value) => {
                  if (value && !selectedLabMates.includes(value)) {
                    setSelectedLabMates([...selectedLabMates, value]);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedLabMates.length > 0 ? "Add lab mate..." : "Share with lab mates (optional)"} />
                </SelectTrigger>
                <SelectContent>
                  {labMembers
                    .filter(member => !selectedLabMates.includes(member.name))
                    .map((member) => (
                      <SelectItem key={member.id} value={member.name}>
                        {member.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {userRole === "supervisor" && (
            <Button
              variant="outline"
              onClick={handleClearAllReservations}
              className="text-red-600 border-red-300 hover:bg-red-50"
            >
              Clear All Reservations
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Pending Reservation Confirmation */}
      {pendingReservation && (
        <Card className="border-yellow-500 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Confirm Reservation</h3>
                  <p className="text-sm text-muted-foreground">
                    {pendingReservation.day}, {formatHour(pendingReservation.startHour)} -{" "}
                    {formatHour(pendingReservation.endHour)} for{" "}
                    {serverList.find((s) => s.id === selectedServer)?.name}
                  </p>
                  {pendingReservation.sharedWith && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Shared with: {pendingReservation.sharedWith}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleCancelReservation}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleConfirmReservation}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Confirm Reservation
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calendar Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={handlePrevWeek}>
          <ChevronLeft />
        </Button>
        <h2 className="text-lg font-medium">
          {weekStart.getTime() === startOfWeek(new Date()).getTime() ? "Current " : ""}Week of {format(weekStart, "MMM dd, yyyy")}
        </h2>
        <Button variant="outline" onClick={handleNextWeek}>
          <ChevronRight />
        </Button>
      </div>

      {/* Tabs for Calendar / Checked-Out */}
      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="checkedout">Reserved Servers</TabsTrigger>
        </TabsList>

        {/* --- WEEKLY CALENDAR VIEW --- */}
        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Weekly Schedule:{" "}
                {loading ? (
                  <Spinner/>
                ) : (
                  serverList.find((s) => s.id === selectedServer)?.name
                )}
              </CardTitle>
              <CardDescription>
                Click and drag to reserve a time block (AM/PM)
              </CardDescription>
            </CardHeader>

            <CardContent>
              {/* Weekly Grid */}
              <div
                className="border rounded-lg overflow-hidden"
                onMouseLeave={() => setDragEnd(null)}
                onMouseUp={handleMouseUp}
              >
                {/* Header Row */}
                <div className="grid grid-cols-8 border-b bg-gray-100 text-sm font-medium">
                  <div className="text-center py-2 border-r">Time</div>
                  {daysOfWeek.map((day) => (
                    <div key={day.name} className="text-center py-2 border-r">
                      {day.name}
                      <div className="text-xs text-muted-foreground">
                        {format(day.dateObj, "MMM dd")}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Hourly Rows */}
                <div className="max-h-[600px] overflow-y-auto">
                  {hours.map((hour, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-8 border-b last:border-none"
                    >
                      <div className="py-2 border-r text-center text-xs text-gray-600 select-none pointer-events-none">
                        {hour}
                      </div>

                      {daysOfWeek.map((day) => {
                        const dayName = day.name;
                        const cellClass = getCellClassForDay(dayName, i);
                        const reservation = getReservationForCell(dayName, i);

                        return (
                          <div
                            key={dayName + i}
                            className={`cursor-pointer transition-colors duration-100 select-none relative group ${cellClass}`}
                            onMouseDown={() => handleMouseDownForDay(dayName, i)}
                            onMouseEnter={() =>
                              handleMouseEnterForDay(dayName, i)
                            }
                            title={reservation ? `Reserved by: ${reservation.studentName}\n${reservation.purpose}${reservation.sharedWith ? `\nShared with: ${reservation.sharedWith}` : ''}` : ""}
                          >
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* --- RESERVED SERVERS TAB --- */}
        <TabsContent value="checkedout">
          <Card>
            <CardHeader>
              <CardTitle>Reserved Servers</CardTitle>
              <CardDescription>
                View all current reservations made by students.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {checkedOutServers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No server reservations found this week.
                </p>
              ) : (
                <ul className="space-y-2">
                  {checkedOutServers.map((item) => (
                    <li
                      key={item.id}
                      className="p-3 border rounded-lg bg-white shadow-sm flex justify-between items-center"
                    >
                      <div className="flex-1">
                        <p className="font-medium">
                          {formatHour(item.startHour)} - {formatHour(item.endHour)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Reserved on {item.day}, {item.date ? format(item.date, "MMM dd, yyyy") : ""} by {item.studentName}
                        </p>
                        {item.sharedWith && (
                          <p className="text-sm text-muted-foreground">
                            Shared with: {item.sharedWith}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {
                            serverList.find((s) => s.id === item.server)?.name
                          }
                        </Badge>
                        {item.dbId && userRole === "supervisor" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteReservation(item)}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
