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

        // Create profile entry for the new user
        if (data.user) {
            const { error: profileError } = await supabase
                .from('profiles')
                .insert([
                    {
                        id: data.user.id,
                        email: data.user.email,
                        full_name: email.split('@')[0] // Default name from email
                    }
                ]);

            if (profileError) {
                console.error("Profile creation error:", profileError);
                // Don't throw - user is created, profile can be added later
            }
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