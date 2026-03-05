import { NextResponse } from 'next/server';
import { createClient } from "@/supabase/serverClient";

export async function GET(request) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const serverId = searchParams.get('serverId');

        let query = supabase
            .from("server_reservations")
            .select(`
                *,
                student:profiles!server_reservations_student_id_fkey(id, full_name, email)
            `)
            .order("start_time", { ascending: true });

        if (serverId) {
            query = query.eq("server_id", serverId);
        }

        const { data, error } = await query;

        if (error) {
            console.error("Error fetching server reservations:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data || [], { status: 200 });
    } catch (error) {
        console.error("Error fetching server reservations:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { server_id, start_time, end_time, purpose, shared_with } = body;

        if (!server_id || !start_time || !end_time) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Build insert object - only include shared_with if provided
        const insertData = {
            server_id,
            start_time,
            end_time,
            student_id: user.id,
            purpose: purpose || null,
            status: 'approved'
        };

        // Only add shared_with if it has a value (column may not exist in some setups)
        if (shared_with) {
            insertData.shared_with = shared_with;
        }

        const { data, error } = await supabase
            .from("server_reservations")
            .insert([insertData])
            .select(`
                *,
                student:profiles!server_reservations_student_id_fkey(id, full_name, email)
            `)
            .single();

        if (error) {
            console.error("Error creating server reservation:", error);

            // Handle specific constraint violations
            if (error.code === '23P01' && error.message.includes('no_server_overlap')) {
                return NextResponse.json(
                    { error: "This server is already reserved for the selected time period. Please choose a different time slot." },
                    { status: 409 }
                );
            }

            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data, { status: 201 });
    } catch (error) {
        console.error("Error creating server reservation:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check if user is a supervisor
        const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (!profile || profile.role !== "supervisor") {
            return NextResponse.json({ error: "Only supervisors can delete reservations" }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: "Missing reservation ID" }, { status: 400 });
        }

        const { data, error } = await supabase
            .from("server_reservations")
            .delete()
            .eq("id", id)
            .select();

        if (error) {
            console.error("Error deleting server reservation:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("Error deleting server reservation:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
