import {createClient} from '../../supabase/superBaseClient';

//supabase returns a dictionary containing fields for user and error
export async function signup(email, password, full_name, role, program, research_interests)
 {
    
    const supabase = await createClient();
    const {data, error} = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name,
                role,
                program,
                research_interests
            }
        }
    });

    if (error) throw error;
    return data;
}

export async function signInWithPassword(email, password){
    const supabase = await createClient();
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

// Forgot password function
export async function sendPasswordResetEmail(email) {
    const {data, error} = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password'
    });

    if (error) throw error;
    return data;
}       



export async function logout() {
    const supabase = await createClient();
    const {error} = await supabase.auth.signOut();
    if (error) throw error;
}

export async function getUser() {
    const supabase = await createClient();
    const {data, error} = await supabase.auth.getUser();
    if (error) throw error;
    return data?.user;
}