import { NextResponse } from 'next/server';
import { createClient } from "@/supabase/serverClient";

async function deleteWorkItem(id) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("work_items")
            .delete()
            .eq("id", id)
            .select();

        if (error) {
            return { success: false, error };
        }
        return { success: true, data: data?.[0] || null };
    } catch (error) {
        return { success: false, error };
    }
}

async function updateWorkItem(id, updatedWorkItem) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("work_items")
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

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        const result = await deleteWorkItem(parseInt(id));
        if (result.success) {
            return NextResponse.json(result.data || { message: 'Deleted successfully' }, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to delete work item' }, { status: 400 });
        }
    } catch (error) {
        console.error("Delete error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        const updatedWorkItem = await request.json();
        const result = await updateWorkItem(parseInt(id), updatedWorkItem);
        if (result.success) {
            return NextResponse.json(result.data, { status: 200 });
        } else {
            return NextResponse.json({ error: 'Failed to update work item' }, { status: 400 });
        }
    } catch (error) {
        console.error("Update error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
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