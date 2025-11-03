import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

const schema = process.env.NEXT_PUBLIC_ENV_SCHEMA || 'public';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
    {
      db: { schema },
    }
  );
}





console.log(": D");
console.log("testing env vars in superbaseClient.js:");

