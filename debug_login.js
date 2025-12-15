
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cspfkzkgpidbysnlozth.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzcGZremtncGlkYnlzbmxvenRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxMjkwNjQsImV4cCI6MjA4MDcwNTA2NH0.bFVcZ3z1nJedd4Y7a3tSCpFS3gkGT_sK28Z6Cg64q3Y';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLogin() {
    console.log("Testing login for praxislexadmin@gmail.com...");
    const { data, error } = await supabase.auth.signInWithPassword({
        email: 'praxislexadmin@gmail.com',
        password: 'SuperAdmin123!',
    });

    if (error) {
        console.error("LOGIN FAILED:", error.message);
        console.error("Full Error:", JSON.stringify(error, null, 2));
    } else {
        console.log("LOGIN SUCCESS! User ID:", data.user.id);
        console.log("Session exists:", !!data.session);
    }
}

testLogin();
