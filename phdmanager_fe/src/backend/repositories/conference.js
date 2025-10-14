import {supabase} from '../../supabase/superBaseClient';

const schema = process.env.NEXT_PUBLIC_ENV_SCHEMA || 'public';

export async function getConferences() {
    console.log('Getting conferences from schema:', schema);
    const {data, error} = await supabase.from(`${schema}.conferences`).select('*');
    if (error) throw error;
    return data;
}

export async function getConferenceIDByName(name) {
    const {data, error} = await supabase.from(`${schema}.conferences`).select('*').eq('Name', name).single();
    if (error) throw error;
    return data;
}

export async function addConference(conference) {
    const {data, error} = await supabase.from(`${schema}.conferences`).insert([conference]).selecet().single();
    if (error) throw error;
    return data;
}

export async function updateConference(id, updatedConference) {
    const {data, error} = await supabase.from(`${schema}.conferences`).update(updatedConference).eq('id', id).select().single();
    if (error) throw error;
    return data;
}