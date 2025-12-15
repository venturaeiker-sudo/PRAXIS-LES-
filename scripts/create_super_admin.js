
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: './.env' });


const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY; // Using Anon key for signup (public) or Service Role if needed for admin bypass

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY son requeridas.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const ADMIN_EMAIL = 'admin.praxislex@gmail.com';
const ADMIN_PASSWORD = 'ManueL6557@'; // Password provided by user

async function createSuperAdmin() {
    console.log(`Intentando crear superusuario: ${ADMIN_EMAIL}`);

    // 1. Sign Up
    const { data, error } = await supabase.auth.signUp({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
    });

    if (error) {
        console.error('Error al crear usuario:', error.message);
        // If user already exists, we proceed to try to promote them anyway
        if (!error.message.includes('User already registered') && !error.message.includes('unique constraint')) {
            process.exit(1);
        } else {
            console.log('El usuario ya existe, procediendo a promocionar...');
        }
    } else {
        console.log('Usuario creado exitosamente:', data.user?.id);
    }

    // 2. Promote to Super Admin using the RPC function we created
    // Note: This requires the `make_superuser` function to be "Security Definer" and accessible by public/anon if using anon key,
    // OR we need to be logged in. Since we just signed up (or failed), we might need to signIn to call RPC if it's restricted.
    // However, usually detailed RPCs are protected.
    // For this script to work robustly without service role key, we should sign in.

    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD
    });

    if (loginError) {
        console.error('Error al iniciar sesión para promoción:', loginError.message);
        return;
    }

    console.log('Sesión iniciada. Ejecutando promoción...');

    const { error: rpcError } = await supabase.rpc('make_superuser', {
        target_email: ADMIN_EMAIL
    });

    if (rpcError) {
        console.error('Error al ejecutar make_superuser:', rpcError);
        console.log('NOTA: Asegúrese de que la función "make_superuser" exista en la base de datos y sea accesible.');
    } else {
        console.log('¡ÉXITO! El usuario ha sido promovido a SUPERADMIN.');
    }
}

createSuperAdmin();
