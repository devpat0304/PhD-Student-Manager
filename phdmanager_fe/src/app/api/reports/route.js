// /api/reports/route.js
import { createClient } from "@/supabase/serverClient";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {

    const supabase = await createClient(); // ⚡ MUST await server client

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    // Upload to storage scoped to the authenticated user's folder
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("Reports")
      .upload(`${user.id}/${file.name}`, file);

    if (uploadError) throw uploadError;

    return NextResponse.json({ success: true, data, uploadData }, { status: 200 });
  } catch (error) {
    console.error("POST /api/reports error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
