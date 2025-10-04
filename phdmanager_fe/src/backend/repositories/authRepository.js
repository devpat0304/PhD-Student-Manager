import {supabase} from '../../supabase/superBaseClient';


export async function signup(email, password) {
    const {data, error} = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) throw error;
    return data;
}