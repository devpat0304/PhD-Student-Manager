// api call for classes

export async function  fetchClasses(year, semester){
    const response = await (fetch(`/api/classes?year=${year}&semester=${semester}`,{
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
    }));
    if(!response.ok){
        throw new Error('Failed to fetch classes');
    }
    return response.json();
}

export async function  addClasses(classData){
    const response = await (fetch("/api/classes",{
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(classData)
    }));
    if(!response.ok){
        throw new Error('Failed to fetch classes');
    }
    return response.json();
}

