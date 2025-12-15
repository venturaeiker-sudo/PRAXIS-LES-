import { createClient } from '@supabase/supabase-js'

const url = 'https://cspfkzkgpidbysnlozth.supabase.co'
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzcGZremtncGlkYnlzbmxvenRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxMjkwNjQsImV4cCI6MjA4MDcwNTA2NH0.bFVcZ3z1nJedd4Y7a3tSCpFS3gkGT_sK28Z6Cg64q3Y'

console.log('Initializing Supabase client...')
const supabase = createClient(url, key)

console.log('Client initialized. Testing connection via auth.getSession()...')

try {
    const { data, error } = await supabase.auth.getSession()
    if (error) {
        console.error('Connection/Auth check failed:', error)
    } else {
        console.log('Connection successful! Session retrieved.')
    }
} catch (e) {
    console.error('Unexpected error:', e)
}
