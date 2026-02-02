
import {supabase} from '@/supabase/superBaseClient';

// Fetch lab members (students) from the same lab as the current user
// students.id = profiles.id, so we join them to get names from profiles
export async function getLabStudents() {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, data: [], error: { message: "Not authenticated" } };
        }

        // Get user's lab_id from profiles
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("lab_id")
            .eq("id", user.id)
            .single();

        if (profileError) {
            console.log("Profile error:", profileError);
            return { success: true, data: [], error: null };
        }

        if (!profile?.lab_id) {
            console.log("User not assigned to a lab");
            return { success: true, data: [], error: null };
        }

        // Get students in the same lab, join with profiles for names
        // Since students.id = profiles.id, we can join directly
        const { data: students, error: studentsError } = await supabase
            .from("students")
            .select("id, lab_id, profiles(full_name, email)")
            .eq("lab_id", profile.lab_id);

        if (studentsError) {
            console.log("Students query error:", studentsError);
            return { success: true, data: [], error: null };
        }

        if (!students || students.length === 0) {
            console.log("No students found in lab");
            return { success: true, data: [], error: null };
        }

        // Map to expected format
        const studentsWithNames = students.map(s => ({
            id: s.id,
            name: s.profiles?.full_name || 'Unknown',
            email: s.profiles?.email || '',
            lab_id: s.lab_id
        }));

        return { success: true, data: studentsWithNames, error: null };
    } catch (error) {
        console.log("getLabStudents exception:", error);
        return { success: true, data: [], error: null };
    }
}

export async function uploadReport(pdf) {
    /*bucketPath="public/Reports/"
    const {data, error} = await supabase.storage.from("Reports").upload(bucketPath,file,{
        cacheControl: '3600',
        upsert: false
    })*/
}

// Fetch all papers from database
export async function getPapers() {
    try {
        const { data, error } = await supabase
            .from("papers")
            .select("*")
            .order("submissiondate", { ascending: false });

        if (error) {
            return { success: false, data: [], error };
        }
        return { success: true, data: data || [], error: null };
    } catch (error) {
        return { success: false, data: [], error };
    }
}

// Fetch all reports from database for the user's lab
export async function getReports() {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, data: [], error: { message: "Not authenticated" } };
        }

        // Get user's lab_id from profiles
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("lab_id")
            .eq("id", user.id)
            .single();

        console.log("getReports - profile:", profile, "error:", profileError);

        if (profileError) {
            console.log("Profile error in getReports:", profileError);
            return { success: true, data: [], error: null };
        }

        if (!profile?.lab_id) {
            console.log("No lab_id in getReports");
            return { success: true, data: [], error: null };
        }

        // Fetch reports first
        const { data, error } = await supabase
            .from("reports")
            .select("*")
            .order("submission_date", { ascending: false });

        console.log("getReports - reports result:", { count: data?.length, error });

        // Check if error is meaningful (not null/undefined/empty object)
        const hasRealError = error && typeof error === 'object' &&
            (error.message || error.code || Object.keys(error).some(k => error[k] !== undefined));

        if (hasRealError) {
            console.log("Reports fetch error:", JSON.stringify(error));
            return { success: false, data: [], error };
        }

        // If we have reports, fetch author names from profiles
        if (data && data.length > 0) {
            const authorIds = [...new Set(data.map(r => r.author_id).filter(Boolean))];
            if (authorIds.length > 0) {
                const { data: profiles } = await supabase
                    .from("profiles")
                    .select("id, full_name, email")
                    .in("id", authorIds);

                // Map profiles to reports
                const profileMap = {};
                profiles?.forEach(p => { profileMap[p.id] = p; });

                const reportsWithAuthors = data.map(r => ({
                    ...r,
                    authorName: profileMap[r.author_id]?.full_name || 'Unknown',
                    authorEmail: profileMap[r.author_id]?.email || ''
                }));

                return { success: true, data: reportsWithAuthors, error: null };
            }
        }

        return { success: true, data: data || [], error: null };
    } catch (error) {
        console.log("getReports exception:", error);
        return { success: false, data: [], error };
    }
}

// Add report to database
export async function addReport(report) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        // Support both single authorId and array of authorIds
        const authorIds = report.authorIds || (report.authorId ? [report.authorId] : []);
        if (authorIds.length === 0) {
            return { success: false, error: { message: "Please select at least one author for the report." } };
        }

        // Get co-author IDs
        const coAuthorIds = report.coAuthorIds || [];

        // Fetch all author and co-author names
        const allIds = [...authorIds, ...coAuthorIds];
        let authorNames = '';
        if (allIds.length > 0) {
            const { data: profiles } = await supabase
                .from("profiles")
                .select("id, full_name")
                .in("id", allIds);

            if (profiles && profiles.length > 0) {
                // Get primary author names
                const primaryNames = profiles
                    .filter(p => authorIds.includes(p.id))
                    .map(p => p.full_name);
                // Get co-author names
                const coAuthorNames = profiles
                    .filter(p => coAuthorIds.includes(p.id))
                    .map(p => p.full_name);

                // Combine: primary authors first, then co-authors
                authorNames = [...primaryNames, ...coAuthorNames].join(', ');
            }
        }

        const { data, error } = await supabase
            .from("reports")
            .insert([{
                title: report.title,
                report_type: report.type,
                submission_date: report.submissionDate,
                status: report.status,
                authors: authorNames,
                summary: report.summary,
                author_id: authorIds[0], // Primary author
                co_author_ids: coAuthorIds, // Store co-author IDs
                created_by: user.id, // Track who created the report
                file_name: report.fileName || `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            }])
            .select();

        if (error) {
            return { success: false, error };
        }
        return { success: true, data: data[0], error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Delete report from database
export async function deleteReport(reportId) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("reports")
            .delete()
            .eq("id", reportId)
            .select();

        if (error) {
            return { success: false, error };
        }

        // Check if any row was actually deleted (RLS may block without error)
        if (!data || data.length === 0) {
            return { success: false, error: { message: "Report not found or you don't have permission to delete it" } };
        }

        return { success: true, error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Update report in database
export async function updateReport(reportId, report) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        // Support both single authorId and array of authorIds
        const authorIds = report.authorIds || (report.authorId ? [report.authorId] : []);

        // Get co-author IDs
        const coAuthorIds = report.coAuthorIds || [];

        // Fetch all author and co-author names
        const allIds = [...authorIds, ...coAuthorIds];
        let authorNames = '';
        if (allIds.length > 0) {
            const { data: profiles } = await supabase
                .from("profiles")
                .select("id, full_name")
                .in("id", allIds);

            if (profiles && profiles.length > 0) {
                // Get primary author names
                const primaryNames = profiles
                    .filter(p => authorIds.includes(p.id))
                    .map(p => p.full_name);
                // Get co-author names
                const coAuthorNames = profiles
                    .filter(p => coAuthorIds.includes(p.id))
                    .map(p => p.full_name);

                // Combine: primary authors first, then co-authors
                authorNames = [...primaryNames, ...coAuthorNames].join(', ');
            }
        }

        const { data, error } = await supabase
            .from("reports")
            .update({
                title: report.title,
                report_type: report.type,
                submission_date: report.submissionDate,
                status: report.status,
                authors: authorNames,
                summary: report.summary,
                author_id: authorIds[0] || report.authorId,
                co_author_ids: coAuthorIds
            })
            .eq("id", reportId)
            .select();

        if (error) {
            return { success: false, error };
        }

        // Check if any row was actually updated (RLS may block without error)
        if (!data || data.length === 0) {
            return { success: false, error: { message: "Report not found or you don't have permission to update it" } };
        }

        return { success: true, data: data[0], error: null };
    } catch (error) {
        return { success: false, error };
    }
}

//add paper to database
export async function addPaper(paper)
{
    try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("papers")
            .insert([{
                abstract: paper.abstract,
                authors: paper.authors,
                conference: paper.conference,
                deadline: paper.deadline,
                status: paper.status,
                submissiondate: paper.submissiondate,
                title: paper.title,
                created_by: user.id
            }])
            .select();

        if (error) {
            return { success: false, error };
        }
        console.log(data);
        return { success: true, error: null };
    } catch (error) {
        return { success: false, error: error };
    }
}

// Delete paper from database
export async function deletePaper(paperId) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { error } = await supabase
            .from("papers")
            .delete()
            .eq("id", paperId);

        if (error) {
            return { success: false, error };
        }
        return { success: true, error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Update paper in database
export async function updatePaper(paperId, paper) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("papers")
            .update({
                title: paper.title,
                conference: paper.conference,
                deadline: paper.deadline,
                status: paper.status,
                authors: paper.authors,
                abstract: paper.abstract
            })
            .eq("id", paperId)
            .select();

        if (error) {
            return { success: false, error };
        }
        return { success: true, data: data[0], error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// ==================== EXPENSES ====================

// Fetch all expenses for the current user
export async function getExpenses() {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, data: [], error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("expenses")
            .select("*")
            .eq("created_by", user.id)
            .order("created_at", { ascending: false });

        if (error) {
            return { success: false, data: [], error };
        }
        return { success: true, data: data || [], error: null };
    } catch (error) {
        return { success: false, data: [], error };
    }
}

// Add expense to database
export async function addExpense(expense) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("expenses")
            .insert([{
                title: expense.title,
                category: expense.category,
                amount: parseFloat(expense.amount),
                expense_date: expense.date,
                description: expense.description,
                status: 'pending',
                receipt_url: expense.receiptPath || null,
                created_by: user.id
            }])
            .select();

        if (error) {
            return { success: false, error };
        }
        return { success: true, data: data[0], error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Update expense in database
export async function updateExpense(expenseId, expense) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("expenses")
            .update({
                title: expense.title,
                category: expense.category,
                amount: parseFloat(expense.amount),
                expense_date: expense.date,
                description: expense.description,
                status: expense.status,
                receipt_url: expense.receiptPath
            })
            .eq("id", expenseId)
            .select();

        if (error) {
            return { success: false, error };
        }

        if (!data || data.length === 0) {
            return { success: false, error: { message: "Expense not found or you don't have permission to update it" } };
        }

        return { success: true, data: data[0], error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Delete expense from database
export async function deleteExpense(expenseId) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const { data, error } = await supabase
            .from("expenses")
            .delete()
            .eq("id", expenseId)
            .select();

        if (error) {
            return { success: false, error };
        }

        if (!data || data.length === 0) {
            return { success: false, error: { message: "Expense not found or you don't have permission to delete it" } };
        }

        return { success: true, error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Upload receipt to Expenses storage bucket
export async function uploadReceipt(file) {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return { success: false, error: { message: "Not authenticated" } };
        }

        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

        const { data, error } = await supabase.storage
            .from("Expenses")
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) {
            return { success: false, error };
        }

        return { success: true, data: { path: data.path }, error: null };
    } catch (error) {
        return { success: false, error };
    }
}

// Get receipt URL from Expenses storage bucket
export async function getReceiptUrl(path) {
    try {
        if (!path) {
            return { success: false, error: { message: "No receipt path provided" } };
        }

        // Use signed URL for private bucket (valid for 24 hours)
        const { data, error } = await supabase.storage
            .from("Expenses")
            .createSignedUrl(path, 86400);

        if (error) {
            return { success: false, error };
        }

        return { success: true, data: { url: data.signedUrl }, error: null };
    } catch (error) {
        return { success: false, error };
    }
}