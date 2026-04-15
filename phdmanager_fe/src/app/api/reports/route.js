// /api/reports/route.js
import { createClient } from "@/supabase/serverClient";
import { NextResponse } from "next/server";
import { getReports } from "@/backend/reports";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {

    const supabase = await createClient(); // ⚡ MUST await server client

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await getReports(supabase,user.id);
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

    // Upload to storage scoped to the authenticated user's folder
    const filePath = `${user.id}/${file.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("Reports")
      .upload(filePath, file);

    if (uploadError) {
      //Detect duplicate file
      if (uploadError.statusCode === "409" || uploadError.message?.includes("exists")) {
        return NextResponse.json({
          success: false,
          code: "DUPLICATE_FILE",
          error: "File already exists"
        }, { status: 409 });
      }

      throw uploadError;
    }

    return NextResponse.json({
      success: true,
      fileName: file.name,  
      path: filePath
      }, { status: 200 });
    }catch (error) {
    console.error("POST /api/reports error:", error);
    return NextResponse.json({ error: "There was an issue with the upload, please try again later" }, { status: 500 });
  }
}
