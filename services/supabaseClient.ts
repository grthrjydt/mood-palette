import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://tugdpddremeebfzabgwe.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1Z2RwZGRyZW1lZWJmemFiZ3dlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3MTQ3NDAsImV4cCI6MjA3NzI5MDc0MH0.Mpm1dC3Z8JOBxFnD1g9sQp-rdqvK4xBAAGCBcOJANR4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
