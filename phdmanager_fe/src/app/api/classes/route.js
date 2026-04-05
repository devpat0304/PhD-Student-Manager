import { createClient } from "@/supabase/serverClient";
import { NextResponse } from "next/server";




async function getAllClasses(year, semester) {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("student_classes")
      .select(`
        id,
        year_taken,
        semester,
        grade,
        classes:classes_id (
          class_code,
          course_name
        )
      `)
      .eq("year_taken", year)
      .eq("semester", semester)
      .order("semester", { ascending: true });

    if (error) {
      console.log("Error fetching classes:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.log("Error fetching classes:", err);
    return { success: false, error: err };
  }
}


async function addClass(classData,supabase,user) {
  try {
    //const supabase = await createClient();
    ///const { data: { user } } = await supabase.auth.getUser();
    //get profile role
    const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
    const normalizedCode = classData.classCode.trim().toUpperCase();
    
    let classRow;
    let classError;
    if(profile.role==="supervisor"){
      // Insert class if it doesn't exist; otherwise reuse it
      const result = await supabase
        .from("classes")
        .upsert(
          {
            class_code: normalizedCode,
            course_name: classData.courseName,
          },
          { onConflict: "class_code" }
        )
        .select("id, class_code, course_name")
        .single();

        classRow = result.data;
        classError = result.error;
        if (classError) {
          console.log("Error creating class:", classError);
          return { success: false, error: classError };
        }
    }
    else{
      const result = await supabase
      .from("classes")
      .select("id, class_code, course_name")
      .eq("class_code", normalizedCode)
      .single();
      
      classRow = result.data;
      classError = result.error;
      if (classError) {
        console.log("Error creating class:", classError);
        return { success: false, error: classError };
      }
    }
    

    // Link the class to the student in student_classes
    const { data: studentClassRow, error: linkError } = await supabase
      .from("student_classes")
      .insert([
        {
          classes_id: classRow.id,
          year_taken: classData.yearTaken,
          semester: classData.semester,
          student_id: user.id
        },
      ])
      .select(`
        id,
        year_taken,
        semester,
        classes:classes_id ( id, class_code, course_name )
      `)
      .single();

    if (linkError) {
      console.log("Error linking class to student:", linkError);
      return { success: false, error: linkError };
    }

    return { success: true, data: studentClassRow };
  } catch (err) {
    console.log("Error adding class:", err);
    return { success: false, error: err };
  }
}

export async function POST(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const classData = await request.json();
    const result = await addClass(classData,supabase,user);
    if (result.success) {
      return NextResponse.json(result.data , {status : 201});
    } else {
      return NextResponse.json({ error: "Failed to add class" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const year = searchParams.get("year");
    const semester = searchParams.get("semester");

    if (!year || !semester) {
      return NextResponse.json({ error: "Year and semester are required" }, { status: 400 });
    }

    const yearInt = Number(year);
    if (Number.isNaN(yearInt)) {
      return NextResponse.json({ error: "Year must be a number" }, { status: 400 });
    }

    const result = await getAllClasses(yearInt, semester.trim());
    if (result.success) {
      return NextResponse.json(result.data, { status: 200 });
    } else {
      return NextResponse.json({ error: "Failed to fetch classes" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}