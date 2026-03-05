import { createClient } from "@/supabase/serverClient";
import { createAdminClient } from "@/supabase/serverAdminClient";
import { NextResponse } from 'next/server';

export async function POST() {
    try {
        const supabase = await createClient();

        // Require authenticated supervisor to run migration
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { data: callerProfile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();
        if (!callerProfile || callerProfile.role !== "supervisor") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const adminClient = createAdminClient();

        // Get all users from auth
        const { data: { users }, error: usersError } = await adminClient.auth.admin.listUsers();

        if (usersError) {
            throw usersError;
        }

        // Get existing profiles
        const { data: existingProfiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id');

        if (profilesError) {
            throw profilesError;
        }

        const existingProfileIds = new Set(existingProfiles.map(p => p.id));

        // Find users without profiles
        const usersWithoutProfiles = users.filter(user => !existingProfileIds.has(user.id));

        if (usersWithoutProfiles.length === 0) {
            return NextResponse.json(
                { message: "All users already have profiles", count: 0 },
                { status: 200 }
            );
        }

        // Create missing profiles
        const profilesToCreate = usersWithoutProfiles.map(user => ({
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
        }));

        const { error: insertError } = await adminClient
            .from('profiles')
            .insert(profilesToCreate);

        if (insertError) {
            throw insertError;
        }

        return NextResponse.json(
            {
                message: "Profiles created successfully",
                count: profilesToCreate.length,
                users: profilesToCreate.map(p => ({ id: p.id, email: p.email }))
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Migration error:", error);
        return NextResponse.json(
            { error: error.message || "Migration failed" },
            { status: 500 }
        );
    }
}
