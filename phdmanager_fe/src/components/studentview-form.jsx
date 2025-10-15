import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
//import { Input } from "@/components/ui/input"
//import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function StudentViewForm ({
    className,
  ...props
}) {
    return (
    <div
      className={cn("student-view-container", className)}
      style={{ display: "flex", flexDirection: "column", gap: "32px", padding: "24px", fontFamily: "Arial, sans-serif" }}
      {...props}
    >
      <h1 style={{ fontSize: "28px", fontWeight: "bold" }}>Hello PhD Student</h1>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <Card style={{ flex: "1 1 200px", padding: "16px", borderRadius: "8px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)", backgroundColor: "#fff" }}>
          <h3>Assignments Submitted</h3>
          <p>5 / 10 completed</p>
        </Card>

        <Card style={{ flex: "1 1 200px", padding: "16px", borderRadius: "8px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)", backgroundColor: "#fff" }}>
          <h3>Pending Assignments</h3>
          <p>3 due this week</p>
        </Card>


        <Card style={{ flex: "1 1 200px", padding: "16px", borderRadius: "8px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)", backgroundColor: "#fff" }}>
          <h3>Reminders</h3>
          <p>Next due: Project report on Oct 2</p>
        </Card>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h2>Submit Assignment</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "400px" }}>
          <Label htmlFor="assignment">Assignment</Label>
          <Input id="assignment" placeholder="Enter assignment name" />

          <Label htmlFor="file">Upload File</Label>
          <Input id="file" type="file" />

          <Button>Submit</Button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h2>Submit Travel Expense</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "400px" }}>
          <Label htmlFor="expense-type">Expense Type</Label>
          <Select id="expense-type" options={["Travel", "Accommodation", "Meal"]} />
          <Input id="amount" type="number" placeholder="Select Type" />

          <Label htmlFor="receipt">Receipt</Label>
          <Input id="receipt" type="file" />

          <Button>Submit Expense</Button>
        </div>
      </div>
    </div>
  );
}

