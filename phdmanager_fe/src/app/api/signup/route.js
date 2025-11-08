import { signup } from "@/backend/repositories/authRepository.js"
import { NextResponse } from 'next/server';
export async function POST(request) {
    //receive post request from /api
    const body = await request.json();
    //deconstruct body
    const {email, password, full_name, role, program, research_interests}=body

    if(!email || !password || !full_name || !role)
    {
        return NextResponse.json({error:"Email, password, full_name, role are required"})
    }
    else
    {
    //call signup and wait for the response from db
    const user=await signup(email, password, full_name, role, program, research_interests)
    }
    
    //based on response return success or failure
    return NextResponse.json({ received: body }, { status: 201 });
}