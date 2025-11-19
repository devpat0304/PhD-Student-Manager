import { createClient } from "@supabase/supabase-js";
import { getReports } from "@/backend/reports";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// 👇 Remove the top-level client — DO NOT CREATE IT HERE
// const supabase = createClient(...);

function getServerSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function GET(request) {
  console.log("API GET called, env schema:", process.env.NEXT_PUBLIC_ENV_SCHEMA);

  try {
    const reports = await getReports();
    return NextResponse.json(reports, { status: 200 });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const supabase = getServerSupabase(); // 👈 Create client only at runtime

  // Get token from client
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace("Bearer ", "");

  const { data: userData, error: userError } = await supabase.auth.getUser(token);

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 401 });
  }

  if (!userData?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Create user-specific client
  const supabaseForUser = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
    }
  );

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  console.log("Uploading ", file.name);

  const { data: uploadData, error: uploadError } =
    await supabaseForUser.storage
      .from("Reports")
      .upload(`${userData.user.id}/${file.name}`, file);

  if (uploadError) {
    return NextResponse.json({ uploadError: uploadError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, uploadData });
}
