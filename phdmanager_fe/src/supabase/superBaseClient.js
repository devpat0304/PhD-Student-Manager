import { createClient } from "@supabase/supabase-js";

//
export const supabase = createClient(
    process.env.NEXT_SUPABASE_URL,
    process.env.NEXT_SUPABASE_ANON_KEY
);

console.log('🔧 [Vercel Build] Supabase URL set:', Boolean(process.env.NEXT_SUPABASE_URL));
console.log('🔧 [Vercel Build] Supabase Key set:', Boolean(process.env.NEXT_SUPABASE_ANON_KEY));