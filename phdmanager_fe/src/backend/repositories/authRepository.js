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

    if(error) {
        console.log(error)
        throw error;
    }
        
    return data;
}