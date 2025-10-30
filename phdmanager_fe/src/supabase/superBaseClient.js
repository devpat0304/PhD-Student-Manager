import { createClient } from "@supabase/supabase-js";

//
const schema = process.env.NEXT_PUBLIC_ENV_SCHEMA || 'public'

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
        db: {
            schema: schema,
        },
    }
);



console.log(": D");
console.log("testing env vars in superbaseClient.js:");

