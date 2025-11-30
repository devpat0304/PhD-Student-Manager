import { createClient } from "@/supabase/serverClient";
import { uploadReport } from './repositories/docRepository';

const schema = process.env.NEXT_PUBLIC_ENV_SCHEMA ?? 'public'


export async function getReports() {  
    const supabase = await createClient();
    console.log('Getting reports from schema:', schema);
    const { data, error } = await supabase.from('reports').select('*');  // Remove schema prefix
    if (error) throw error;
    return data;
}

export async function createReport(request) {
    const supabase = await createClient();
    const { data, error } = await supabase.from('reports').insert(request.body);
    if (error) throw error;
    return data;
}

// For Muktar's reference
// I'm keeping this here for now, not sure if you want to implement your changes in here.

/*
export async function createReport(request){
  //get token from client
  const authHeader = request.headers.get("authorization") || ""
  const token=authHeader.replace("Bearer ","")//get actual token value
  
  const {data: userData,error:userError }=await supabase.auth.getUser(token)//return user object
  if(userError){
    return NextResponse.json({error: userError.message},{status: 401})
  }
  else if(!userData?.user){
    console.error("Auth error:", userError);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  //Create a client that uses this user’s access token
  const supabaseForUser = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
    }
  );
  const formData=await request.formData()
  const file=formData.get("file")
  if(!file){
    return NextResponse.json({error: "No file uploaded"}, {status: 400});
  }
  console.log("Uploading ",file.name)
  const {data: uploadData, error: uploadError}= await supabaseForUser.storage.from("Reports").upload(`${userData.user.id}/${file.name}`,file);//users can only upload data to their own folder
    if(uploadError){
        if(uploadError.message=="The resource already exists")
        {
          alert("This file already exists")
        }
        return NextResponse.json({uploadError: uploadError.message},{status: 500})
    }
    else{
        return NextResponse.json({success: true,uploadData})
    }
}
*/
