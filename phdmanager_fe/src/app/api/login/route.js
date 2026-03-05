import { createClient } from "@/supabase/serverClient";
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        // Receive post request from /api
        const body = await request.json();

        // Deconstruct body
        const { email, password, rememberMe = true } = body;

        // Validate required fields
        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        // Create server-side Supabase client
        const supabase = await createClient();

        // Call signInWithPassword and wait for the response from db
        const { data, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
            options: {
                // Remember Me: if checked, session persists; if not, session is temporary
                persistSession: rememberMe
            }
        });

        if (authError) {
            throw authError;
        }

        // Return only safe user-facing data; session tokens are set via httpOnly cookies by the server client
        return NextResponse.json(
            {
                user: {
                    id: data.user.id,
                    email: data.user.email,
                    role: data.user.user_metadata?.role,
                },
                message: "Login successful"
            },
            { status: 200 }
        );
    } catch (error) {
        // Handle errors
        console.error("Login error:", error);

        // Provide specific error messages
        let errorMessage = "Login failed. Please try again.";
        let statusCode = 400;

        if (error.message?.includes("Invalid login credentials")) {
            errorMessage = "Invalid email or password. Please try again.";
        } else if (error.message?.includes("Email not confirmed")) {
            errorMessage = "Please verify your email address before logging in.";
        } else if (error.message?.includes("User not found")) {
            errorMessage = "No account found with this email address.";
        } else if (error.message?.includes("Too many requests")) {
            errorMessage = "Too many login attempts. Please try again in a few minutes.";
            statusCode = 429;
        } else if (error.message) {
            errorMessage = error.message;
        }

        return NextResponse.json(
            { error: errorMessage },
            { status: statusCode }
        );
    }
}
