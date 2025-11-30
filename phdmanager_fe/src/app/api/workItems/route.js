import { NextResponse } from 'next/server';
import { createClient } from "@/supabase/serverClient";


async function getWorkItems() {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("work_items")
            .select("*");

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

        if (workItem.assigneeName) {
            const { data: profile, error: profileError } = await supabase
                .from("profiles")
                .select("id")
                .eq("full_name", workItem.assigneeName) 
                .single();

            if (profileError) {
                throw new Error("Assignee not found");
            }

            assigneeId = profile.id;
        } else {
            assigneeId = user.id; // default to current user
        }
        const { data, error } = await supabase
            .from("work_items")
            .insert([ 
                {
                    title: workItem.title,
                    assignee_id: workItem.assigneeId ?? assigneeId,
                    status: workItem.status,
                    due_date: workItem.dueDate || null,
                    priority: workItem.priority,
                    tags: workItem.tags ?? [],
                    assignee_name: workItem.assigneeName || null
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

async function updateWorkItem(id, updatedWorkItem) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("Work_Items")
            .update(updatedWorkItem)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.log("Error updating work item:", error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.log("Error updating work item:", error);
        return { success: false, error };
    }
}

async function deleteWorkItem(id) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("Work_Items")
            .delete()
            .eq("id", id)
            .select()
            .single();
        if (error) {
            console.log("Error deleting work item:", error);
            return { success: false, error };
        }
        return { success: true, data };
    } catch (error) {
        console.log("Error deleting work item:", error);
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
export async function PUT(request) {
    try {
        const { id, updatedWorkItem } = await request.json();
        const result = await updateWorkItem(id, updatedWorkItem);
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to update work item' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const { id } = await request.json();
        const result = await deleteWorkItem(id);
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to delete work item' }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

