import { supabase } from '../supabase/superBaseClient'
import { uploadReport } from './repositories/docRepository';

const schema = process.env.NEXT_PUBLIC_ENV_SCHEMA || 'public'

export async function getReports() {
    console.log('Getting reports from schema:', schema);
    const { data, error } = await supabase.from(`${schema}.reports`).select('*');
    if (error) throw error;
    return data;
}

