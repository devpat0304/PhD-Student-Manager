import { supabase } from "@/supabase/superBaseClient";

export async function getWorkItems() {
    try {
        const { data, error } = await supabase
            .from("work_items")
            .select("*");

        if (error) {
            console.error("Error fetching work items:", error);
            return { success: false, error };
        }

        return { success: true, data };

    } catch (error) {
        console.error("Error fetching work items:", error);
        return { success: false, error };
    }
}

export async function addWorkItem(workItem) {
    try {
        const { data, error } = await supabase
            .from("work_items")
            .insert([workItem])
            .select()
            .single();

        if (error) {
            console.error("Error adding work item:", error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error adding work item:", error);
        return { success: false, error };
    }
}

export async function updateWorkItem(id, updatedWorkItem) {
    try {
        const { data, error } = await supabase
            .from("work_items")
            .update(updatedWorkItem)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("Error updating work item:", error);
            return { success: false, error };
        }

        return { success: true, data };
    } catch (error) {
        console.error("Error updating work item:", error);
        return { success: false, error };
    }
}

export async function deleteWorkItem(id) {
    try {
        const { data, error } = await supabase
            .from("work_items")
            .delete()
            .eq("id", id)
            .select()
            .single();
        if (error) {
            console.error("Error deleting work item:", error);
            return { success: false, error };
        }
        return { success: true, data };
    } catch (error) {
        console.error("Error deleting work item:", error);
        return { success: false, error };
    }
}