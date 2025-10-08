import {supabase} from '../../supabase/superBaseClient';

//supabase returns a dictionary containing fields for user and error
export async function signup(email, password) {
    console.log("URL:", process.env.NEXT_SUPABASE_URL);
    console.log("ANON KEY:", process.env.NEXT_SUPABASE_ANON_KEY);

    const {data, error} = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) throw error;
    return data;
}

export async function signInWithPassword(email, password){
    const {data,error} = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    })

    if(error) throw error;
    return data;
}