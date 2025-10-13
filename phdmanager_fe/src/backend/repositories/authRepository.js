import {supabase} from '../../supabase/superBaseClient';

//supabase returns a dictionary containing fields for user and error
export async function signup(email, password) {
    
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

export async function login(email, password) {
    const {data, error} = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) throw error;
    return data;
}

export async function logout() {
    const {error} = await supabase.auth.signOut();
    if (error) throw error;
}

export async function getUser() {
    const {data, error} = await supabase.auth.getUser();
    if (error) throw error;
    return data?.user;
}