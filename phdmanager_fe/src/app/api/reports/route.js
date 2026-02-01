// /api/reports/route.js
import { createClient } from "@/supabase/serverClient";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {

    const supabase = await createClient(); // ⚡ MUST await server client
    console.log("Fetching reports...");

    const { data, error } = await supabase.from("reports").select("*");
    if (error) throw error;

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const supabase = await createClient(); // ⚡ MUST await server client
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Example: insert metadata into "reports" table
    const { data, error } = await supabase.from("reports").insert({
      name: file.name,
      uploaded_at: new Date().toISOString(),
    });

    if (error) throw error;

    // Upload to storage
    const userId = "default-user"; // replace with actual user ID if using auth
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("Reports")
      .upload(`${userId}/${file.name}`, file);

    if (uploadError) throw uploadError;

    return NextResponse.json({ success: true, data, uploadData }, { status: 200 });
  } catch (error) {
    console.error("POST /api/reports error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
