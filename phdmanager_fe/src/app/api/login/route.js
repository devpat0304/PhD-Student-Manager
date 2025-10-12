import { signInWithPassword } from "@/backend/repositories/authRepository.js"
import { NextResponse } from 'next/server';
export async function POST(request) {
    //receive post request from /api
    const body = await request.json();
    //deconstruct body
        const {email, password}=body
        if(!email || !password)
        {
            return NextResponse.json({error:"Email and password are required"})
        }
        else
        {
        //call signup and wait for the response from db
        const user=await signInWithPassword(email,password)
        }
        
        //based on response return success or failure
        return NextResponse.json({ received: body }, { status: 201 });
}