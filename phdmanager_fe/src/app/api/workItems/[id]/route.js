import { NextResponse } from 'next/server';
import { createClient } from "@/supabase/serverClient";

export async function DELETE(request, { params }) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const itemId = parseInt(id);

        // Only allow deletion if user is creator or assignee
        const { data, error } = await supabase
            .from("work_items")
            .delete()
            .eq("id", itemId)
            .or(`created_by_id.eq.${user.id},assignee_id.eq.${user.id}`)
            .select();

        if (error) {
            return NextResponse.json({ error: 'Failed to delete work item' }, { status: 400 });
        }
        if (!data || data.length === 0) {
            return NextResponse.json({ error: 'Not found or not authorized' }, { status: 404 });
        }
        return NextResponse.json(data[0] || { message: 'Deleted successfully' }, { status: 200 });
    } catch (error) {
        console.error("Delete error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const itemId = parseInt(id);
        const updatedWorkItem = await request.json();

        // Only allow update if user is creator or assignee
        const { data, error } = await supabase
            .from("work_items")
            .update(updatedWorkItem)
            .eq("id", itemId)
            .or(`created_by_id.eq.${user.id},assignee_id.eq.${user.id}`)
            .select()
            .single();

        if (error) {
            console.log("Error updating work item:", error);
            return NextResponse.json({ error: 'Failed to update work item' }, { status: 400 });
        }

        return NextResponse.json(data, { status: 200 });
    } catch (error) {
        console.error("Update error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

