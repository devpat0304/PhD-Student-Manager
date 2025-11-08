import { createClient } from "@/supabase/serverClient";
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        // Receive post request from /api
        const body = await request.json();

        // Deconstruct body
        const { email, password } = body;

        // Validate required fields
        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        // Create server-side Supabase client
        const supabase = await createClient();

        // Call signup and wait for the response from db
        const { data, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) {
            throw authError;
        }

        // Return success response
        return NextResponse.json(
            { user: data, message: "Account created successfully" },
            { status: 201 }
        );
    } catch (error) {
        // Handle errors
        console.error("Signup error:", error);

        return NextResponse.json(
            { error: error.message || "Signup failed. Please try again." },
            { status: 400 }
        );
    }
}