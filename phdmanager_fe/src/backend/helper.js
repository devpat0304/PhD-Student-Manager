// import {supabase} from '@/supabase/superBaseClient';




// export async function getidfromname(name){
//     const {data,error}=await supabase
//     .from('profiles')
//     .select('id')
//     .eq('username',name)
//     .single();
//    if (error) {
//        console.log("Error fetching user ID:", error);
//        return { success: false, error };
//    }

//    return { success: true, data };
// }

// export async function getsession(){
//     const {data,error}=await supabase.auth.getSession();
//    if (error) {
//        console.log("Error fetching session:", error);
//        return { success: false, error };
//    }

//    return { success: true, data };
// }
