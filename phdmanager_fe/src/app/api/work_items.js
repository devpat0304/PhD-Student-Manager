// api calls related to work items

export async function fetchWorkItems() {
    const response = await fetch("/api/workItems", {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" }
    });
    if (!response.ok) {
        throw new Error('Failed to fetch work items');
    }
    return response.json();
}

export async function createWorkItem(workItem) {
    const response = await fetch("/api/workItems", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workItem)
    });
    if (!response.ok) {
        throw new Error('Failed to create work item');
    }
    return response.json();
}

export async function updateWorkItem(id, updatedWorkItem) {
    const response = await fetch(`/api/workItems/${id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedWorkItem)
    });
    if (!response.ok) {
        throw new Error('Failed to update work item');
    }
    return response.json();
}

export async function deleteWorkItem(id) {
    const response = await fetch(`/api/workItems/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" }
    });
    if (!response.ok) {
        throw new Error('Failed to delete work item');
    }
    return response.json();
}
