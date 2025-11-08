//Authentication(login/signup) API calls
//fetch("/api/blank/", ...) is used by app router to locate where to send data and where to receive confirmation/errors from
export async function signupUser({name , email, password},role)
{
    const message=await fetch("/api/signup",{
        method: "POST",
        credentials: "include",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
            "full_name":name,
            "email":email,
            "password":password,
            "role":role
        })

    });
            
        if(!message.ok)
        {
            throw new Error("Failed Signup")
        }
            //response from backend
        const response=await message.json();
        console.log("Successful Signup:",response)
}

export async function loginUser({email, password})
{
    const message=await fetch("/api/login",{
        method: "POST",
        credentials: "include",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
            "email":email,
            "password":password
        })

    });
        if(!message.ok)
        {
            throw new Error("Failed Login")
        }
        //response from backend
        const response=await message.json();
        console.log("Successful Login:",response)
}