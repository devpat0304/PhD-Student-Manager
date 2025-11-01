"use client";
import { useState } from "react";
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
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function Page() {
  const [selectedEquipment, setSelectedEquipment] = useState("microscope");
  const [reservations, setReservations] = useState([]);
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [selectedTeam, setSelectedTeam] = useState("Team A");

  const equipmentList = [
    { id: "microscope", name: "Electron Microscope" },
    { id: "printer", name: "3D Printer" },
    { id: "spectrometer", name: "Spectrometer" },
    { id: "laser", name: "Laser Cutter" },
  ];

  const teamList = ["Team A", "Team B"];

  const hours = Array.from({ length: 24 }, (_, i) => formatHour(i));

  function formatHour(hour24) {
    const suffix = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    return `${hour12} ${suffix}`;
  }

  function startOfWeek(date) {
    const day = date.getDay(); // 0 = Sunday
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    return new Date(date.setDate(diff));
  }

  const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    return {
      name: format(date, "EEEE"),
      date: format(date, "MMM dd, yyyy"),
    };
  });

  const handlePrevWeek = () =>
    setWeekStart(new Date(weekStart.setDate(weekStart.getDate() - 7)));
  const handleNextWeek = () =>
    setWeekStart(new Date(weekStart.setDate(weekStart.getDate() + 7)));

  // --- Drag handlers for weekly calendar ---
  const handleMouseDownForDay = (day, hour) => {
    setDragStart({ day, hour });
  };

  const handleMouseEnterForDay = (day, hour) => {
    if (dragStart !== null && dragStart.day === day) {
      setDragEnd({ day, hour });
    }
  };

  const handleMouseUp = () => {
    if (dragStart !== null && dragEnd !== null && dragStart.day === dragEnd.day) {
      const start = Math.min(dragStart.hour, dragEnd.hour);
      const end = Math.max(dragStart.hour, dragEnd.hour);
      const newReservation = {
        id: reservations.length + 1,
        equipment: selectedEquipment,
        day: dragStart.day,
        startHour: start,
        endHour: end + 1,
        team: selectedTeam, //  use user-selected team
      };
      setReservations([...reservations, newReservation]);
    }
    setDragStart(null);
    setDragEnd(null);
  };

  const getCellClassForDay = (day, hour) => {
    if (dragStart !== null && dragEnd !== null && dragStart.day === day) {
      const start = Math.min(dragStart.hour, dragEnd.hour);
      const end = Math.max(dragStart.hour, dragEnd.hour);
      if (hour >= start && hour <= end) return "bg-blue-200";
    }
    const reserved = reservations.some(
      (r) =>
        r.day === day &&
        r.equipment === selectedEquipment &&
        hour >= r.startHour &&
        hour < r.endHour
    );
    return reserved ? "bg-green-300" : "bg-white hover:bg-blue-50";
  };

  const checkedOutItems = reservations.filter(
    (r) => r.equipment === selectedEquipment
  );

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
              <SelectValue placeholder="Select equipment" />
            </SelectTrigger>
            <SelectContent>
              {equipmentList.map((eq) => (
                <SelectItem key={eq.id} value={eq.id}>
                  {eq.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Team Selector */}
          <Select value={selectedTeam} onValueChange={setSelectedTeam}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select Team" />
            </SelectTrigger>
            <SelectContent>
              {teamList.map((team) => (
                <SelectItem key={team} value={team}>
                  {team}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => setReservations([])}
            className="text-red-600 border-red-300 hover:bg-red-50"
          >
            Clear All Reservations
          </Button>
        </CardContent>
      </Card>

      {/* Calendar Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={handlePrevWeek}>
          <ChevronLeft />
        </Button>
        <h2 className="text-lg font-medium">
          Week of {format(weekStart, "MMM dd, yyyy")}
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
              <CardTitle>
                Weekly Schedule:{" "}
                {equipmentList.find((e) => e.id === selectedEquipment)?.name}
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
                  <div className="w-20 text-center py-2 border-r">Time</div>
                  {daysOfWeek.map((day) => (
                    <div key={day.name} className="text-center py-2 border-r">
                      {day.name}
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(day.date), "MMM dd")}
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
                      <div className="w-20 py-2 border-r text-center text-xs text-gray-600">
                        {hour}
                      </div>

                      {/* Day Columns */}
                      {daysOfWeek.map((day) => {
                        const dayName = day.name;
                        const cellClass = getCellClassForDay(dayName, i);
                        return (
                          <div
                            key={dayName + i}
                            className={`cursor-pointer transition-colors duration-100 ${cellClass}`}
                            onMouseDown={() => handleMouseDownForDay(dayName, i)}
                            onMouseEnter={() =>
                              handleMouseEnterForDay(dayName, i)
                            }
                          ></div>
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
                      <div>
                        <p className="font-medium">
                          {formatHour(item.startHour)} - {formatHour(item.endHour)}{" "}
                          ({item.team})
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Reserved on {item.day}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {
                          equipmentList.find((e) => e.id === item.equipment)
                            ?.name
                        }
                      </Badge>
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
