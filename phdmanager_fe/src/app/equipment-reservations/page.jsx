"use client";
import { useState, useEffect } from "react";
import { fetchReservations, createReservation, deleteReservation } from "../api/equipment_reservations";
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
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [equipmentList, setEquipmentList] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [pendingReservation, setPendingReservation] = useState(null);
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selectedLabMates, setSelectedLabMates] = useState([]);
  const [labMembers, setLabMembers] = useState([]);
  const [userRole, setUserRole] = useState(null);
  const [currentUserName, setCurrentUserName] = useState("");

  const hours = Array.from({ length: 24 }, (_, i) => formatHour(i));

  const loadEquipment = async () => {
    try {
      const { supabase } = await import("@/supabase/superBaseClient");

      // Get current user's lab_id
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

      // Load equipment only from user's lab
      const { data, error } = await supabase
        .from("lab_equipment")
        .select("*")
        .eq("lab_id", profile.lab_id)
        .order("name");

      if (error) {
        console.error("Error loading equipment:", error);
        return;
      }

      setEquipmentList(data || []);
      if (data && data.length > 0) {
        setSelectedEquipment(data[0].id); // Select first equipment by default
      }

      // Load lab members for sharing
      const { data: members, error: membersError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("lab_id", profile.lab_id)
        .neq("id", user.id) // Exclude current user
        .order("full_name");

      if (!membersError) {
        setLabMembers(members || []);
      }
    } catch (error) {
      console.error("Error loading equipment:", error);
    }
  };

  // Fetch equipment on component mount
  useEffect(() => {
    const fetchEquipment = async () => {
      setLoading(true);
      await loadEquipment();
      setLoading(false);
    };

    fetchEquipment();
  }, []);

  // Fetch reservations when equipment changes
  useEffect(() => {
    if (selectedEquipment) {
      loadReservations();
    }
  }, [selectedEquipment]);

  const loadReservations = async () => {
    try {
      console.log("Loading reservations...");
      const data = await fetchReservations();
      console.log("Fetched reservations from DB:", data);
      // Convert database reservations to UI format
      const uiReservations = data.map(res => convertDBtoUI(res));
      console.log("Converted to UI format:", uiReservations);
      setReservations(uiReservations);
    } catch (error) {
      console.error("Error loading reservations:", error);
    }
  };

  // Convert database format to UI format
  const convertDBtoUI = (dbReservation) => {
    const startDate = new Date(dbReservation.start_time);
    const endDate = new Date(dbReservation.end_time);
    const dayName = format(startDate, "EEEE");

    // Store the date (without time) for week comparison
    const reservationDate = new Date(startDate);
    reservationDate.setHours(0, 0, 0, 0);

    console.log("Converting reservation:", {
      start_time: dbReservation.start_time,
      startDate,
      dayName,
      startHour: startDate.getHours(),
      endHour: endDate.getHours()
    });

    return {
      id: dbReservation.id,
      equipment: dbReservation.equipment_id,
      day: dayName,
      date: reservationDate, // Store the actual date
      startHour: startDate.getHours(),
      endHour: endDate.getHours(),
      team: dbReservation.notes || "Unknown",
      dbId: dbReservation.id,
      studentName: dbReservation.student?.full_name || "Unknown User",
      studentEmail: dbReservation.student?.email || "",
      studentId: dbReservation.student_id
    };
  };

  // Convert UI format to database format
  const convertUItoDateTimes = (dayName, startHour, endHour) => {
    // Find the actual date for the day name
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
    date.setHours(0, 0, 0, 0); // Normalize to start of day
    return {
      name: format(date, "EEEE"),
      dateStr: format(date, "MMM dd, yyyy"),
      dateObj: new Date(date), // Store the actual Date object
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
        if (r.equipment !== selectedEquipment || r.day !== dragStart.day) return false;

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
      // Include current user + selected lab mates
      const sharedWith = selectedLabMates.length > 0
        ? [currentUserName, ...selectedLabMates].join(', ')
        : currentUserName;
      setPendingReservation({
        equipment: selectedEquipment,
        day: dragStart.day,
        startHour: start,
        endHour: end + 1,
        sharedWith: sharedWith,
      });
    }
    setDragStart(null);
    setDragEnd(null);
  };

  const handleConfirmReservation = async () => {
    if (!pendingReservation) return;

    try {
      // Convert to database format and save
      const { startTime, endTime } = convertUItoDateTimes(
        pendingReservation.day,
        pendingReservation.startHour,
        pendingReservation.endHour
      );

      const dbReservation = await createReservation({
        equipment_id: selectedEquipment,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        team: pendingReservation.sharedWith // Store shared members in notes field
      });

      // Convert the DB reservation to UI format
      const confirmedReservation = convertDBtoUI(dbReservation);

      setReservations([...reservations, confirmedReservation]);
      setPendingReservation(null);
      setSelectedLabMates([]); // Clear lab mates selection after confirmation
      alert("Reservation confirmed!");
    } catch (error) {
      console.error("Error saving reservation:", error);
      alert("Failed to save reservation: " + error.message);
    }
  };

  const handleCancelReservation = () => {
    setPendingReservation(null);
  };

  const handleDeleteReservation = async (reservation) => {
    if (!confirm(`Delete reservation for ${reservation.day}, ${formatHour(reservation.startHour)} - ${formatHour(reservation.endHour)}?`)) {
      return;
    }

    try {
      await deleteReservation(reservation.dbId);
      setReservations(prev => prev.filter(r => r.id !== reservation.id));
      alert("Reservation deleted successfully!");
    } catch (error) {
      console.error("Error deleting reservation:", error);
      alert("Failed to delete reservation: " + error.message);
    }
  };

  const handleClearAllReservations = async () => {
    // Only clear reservations for the currently selected equipment
    const equipmentReservations = reservations.filter(r => r.equipment === selectedEquipment && r.dbId);

    if (equipmentReservations.length === 0) {
      alert("No reservations to clear for this equipment.");
      return;
    }

    if (!confirm(`Delete all ${equipmentReservations.length} reservations for ${equipmentList.find(e => e.id === selectedEquipment)?.name}?`)) {
      return;
    }

    try {
      // Delete each reservation from the database
      for (const reservation of equipmentReservations) {
        await deleteReservation(reservation.dbId);
      }
      // Update local state
      setReservations(prev => prev.filter(r => r.equipment !== selectedEquipment));
      alert("All reservations cleared successfully!");
    } catch (error) {
      console.error("Error clearing reservations:", error);
      alert("Failed to clear some reservations: " + error.message);
      // Reload to get current state
      loadReservations();
    }
  };

  const getReservationForCell = (day, hour) => {
    // Find the actual date for this day in the current week
    const dayInfo = daysOfWeek.find(d => d.name === day);
    if (!dayInfo) return null;

    const cellDate = dayInfo.dateObj;

    return reservations.find((r) => {
      if (r.equipment !== selectedEquipment) return false;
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
    // Generate consistent color from user ID
    const colors = [
      "bg-blue-300",
      "bg-green-300",
      "bg-purple-300",
      "bg-pink-300",
      "bg-yellow-300",
      "bg-indigo-300",
      "bg-red-300",
      "bg-teal-300"
    ];

    // Simple hash function to get consistent color
    const hash = studentId?.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) || 0;
    return colors[hash % colors.length];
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

  // Filter reservations by selected equipment AND current week
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const checkedOutItems = reservations.filter((r) => {
    if (r.equipment !== selectedEquipment) return false;
    if (!r.date) return false;
    // Check if reservation date is within the current week
    return r.date >= weekStart && r.date < weekEnd;
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Lab Equipment Reservation</h1>
          <p className="text-muted-foreground">
            Reserve and manage shared lab equipment by time slot.
          </p>
        </div>
      </div>

      {/* Equipment + Team Selectors */}
      <Card>
        <CardHeader>
          <CardTitle>Select Options</CardTitle>
          <CardDescription>
            Choose a lab device and your team before making reservations.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 items-center">
          {/* Equipment Selector */}
          <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
            <SelectTrigger className="w-[250px]">
              {loading ? <Spinner /> : <SelectValue placeholder="Select server" />}
            </SelectTrigger>
            <SelectContent>
              {equipmentList.map((eq) => (
                <SelectItem key={eq.id} value={eq.id}>
                  {eq.name}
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
                        onClick={() => setSelectedLabMates(prev => prev.filter(n => n !== name))}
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
                    setSelectedLabMates(prev => [...prev, value]);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedLabMates.length > 0 ? "Add lab mate..." : "Share with lab mates (optional)"} />
                </SelectTrigger>
                <SelectContent>
                  {labMembers
                    .filter(member => !selectedLabMates.includes(member.full_name))
                    .map((member) => (
                      <SelectItem key={member.id} value={member.full_name}>
                        {member.full_name}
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
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Confirm Reservation</h3>
                <p className="text-sm text-muted-foreground">
                  {pendingReservation.day}, {formatHour(pendingReservation.startHour)} -{" "}
                  {formatHour(pendingReservation.endHour)} for{" "}
                  {equipmentList.find((e) => e.id === selectedEquipment)?.name}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Shared with: {pendingReservation.sharedWith}
                </p>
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
          <TabsTrigger value="checkedout">Checked-Out Items</TabsTrigger>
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
                  equipmentList.find((e) => e.id === selectedEquipment)?.name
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
                      {/* Time Column */}
                      <div className="py-2 border-r text-center text-xs text-gray-600 select-none pointer-events-none">
                        {hour}
                      </div>

                      {/* Day Columns */}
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
                            title={reservation ? `Reserved by: ${reservation.studentName}\nShared with: ${reservation.team}` : ""}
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

        {/* --- CHECKED OUT ITEMS TAB --- */}
        <TabsContent value="checkedout">
          <Card>
            <CardHeader>
              <CardTitle>Checked-Out Items</CardTitle>
              <CardDescription>
                View all current reservations for this equipment
              </CardDescription>
            </CardHeader>
            <CardContent>
              {checkedOutItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No reservations found this week.
                </p>
              ) : (
                <ul className="space-y-2">
                  {checkedOutItems.map((item) => (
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
                        {item.team && (
                          <p className="text-xs text-muted-foreground">
                            Shared with: {item.team}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {
                            equipmentList.find((e) => e.id === item.equipment)
                              ?.name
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
