import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.')
}

// Client-side Supabase client (singleton pattern)
let supabaseClient: ReturnType<typeof createClient> | undefined

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient(supabaseUrl!, supabaseAnonKey!)
  }
  return supabaseClient
}

// Server-side Supabase client (if needed for Server Actions/Route Handlers)
// For this example, we'll primarily use the client-side client in app/page.tsx
// but this pattern is good practice for full-stack Next.js apps.
export function createServerSupabaseClient() {
  // This would typically be used in Server Components or API Routes
  // For client-side components, use getSupabaseClient()
  return createClient(supabaseUrl!, supabaseAnonKey!)
}
