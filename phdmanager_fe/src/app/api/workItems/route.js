import { NextResponse } from 'next/server';
import { createClient } from "@/supabase/serverClient";


async function getWorkItems() {
    try {
        const supabase = await createClient();

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            console.log("Error getting user:", userError);
            return { success: false, error: userError || new Error("Not authenticated") };
        }

        // Get current user's full_name from profiles
        const { data: profile } = await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", user.id)
            .single();

        const userFullName = profile?.full_name;

        // Fetch work items where user is creator OR assignee (by ID or by name in assignee_name)
        // Since assignee_name can contain multiple names comma-separated, use ilike to search
        let query = supabase
            .from("work_items")
            .select("*");

        if (userFullName) {
            // Check: creator OR assignee_id matches OR user's name is in assignee_name
            query = query.or(`created_by_id.eq.${user.id},assignee_id.eq.${user.id},assignee_name.ilike.%${userFullName}%`);
        } else {
            // Fallback if no profile name found
            query = query.or(`created_by_id.eq.${user.id},assignee_id.eq.${user.id}`);
        }

        const { data, error } = await query;

        if (error) {
            console.log("Error fetching work items:", error);
            return { success: false, error };
        }

        return { success: true, data };

    } catch (error) {
        console.log("Error fetching work items:", error);
        return { success: false, error };
    }
}

async function addWorkItem(workItem) {
    try {
        const supabase = await createClient();

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) throw userError ?? new Error("No user");

        let assigneeId = null;

        // Check both camelCase and snake_case for assignee name
        const assigneeName = workItem.assigneeName || workItem.assignee_name;
        const names = assigneeName ? assigneeName.split(",").map(n => n.trim()).filter(Boolean) : [];

        if (names.length === 1) {
            // Single assignee — resolve to profile ID
            const { data: profile, error: profileError } = await supabase
                .from("profiles")
                .select("id")
                .eq("full_name", names[0])
                .single();

            if (profileError) {
                assigneeId = user.id;
            } else {
                assigneeId = profile.id;
            }
        } else {
            // Multiple assignees or no name — skip ID resolution
            assigneeId = user.id;
        }
        const finalAssigneeId = workItem.assigneeId ?? assigneeId;
        console.log("Creating work item with assignee_id:", finalAssigneeId, "for name:", assigneeName);

        const { data, error } = await supabase
            .from("work_items")
            .insert([
                {
                    title: workItem.title,
                    assignee_id: finalAssigneeId,
                    status: workItem.status,
                    due_date: workItem.due_date || workItem.dueDate || null,
                    priority: workItem.priority,
                    tags: workItem.tags ?? [],
                    assignee_name: workItem.assignee_name || workItem.assigneeName || null,
                    created_by_id: user.id
                }
            ])
            .select()
            .single();

        if (error) {
            console.log("Error adding work item:", error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.log("Error adding work item:", error);
        return { success: false, error };
    }
}




export async function GET() {
    try {
        const result = await getWorkItems();
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to fetch work items' }, { status: 400 });
        }  
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const workItem = await request.json();
        const result = await addWorkItem(workItem);
        if (result.success) {
            return NextResponse.json(result.data, { status: 201 });
        } else {
            return NextResponse.json({ error: 'Failed to add work item' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

