import { supabase } from '../supabase/superBaseClient'



export async function getReports() {
    console.log('Getting reports from schema:', schema);
    const { data, error } = await supabase.from('reports').select('*');
    if (error) throw error;
    return data;
}
