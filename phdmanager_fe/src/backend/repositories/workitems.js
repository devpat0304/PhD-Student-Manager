
import { createClient } from "@/supabase/superBaseClient";


export async function getWorkItems() {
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

export async function addWorkItem(workItem) {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("work_items")
            .insert([ 
                {
                    title: workItem.title,
                    assignee_id: workItem.assigneeId ?? null,
                    status: workItem.status,
                    due_date: workItem.dueDate || null,
                    priority: workItem.priority,
                    tags: workItem.tags ?? [],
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

export async function updateWorkItem(id, updatedWorkItem) {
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

export async function deleteWorkItem(id) {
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

