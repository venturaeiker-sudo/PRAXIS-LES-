
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCreateCase() {
    console.log('Fetching a client...');
    const { data: clients, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .limit(1);

    if (clientError || !clients || clients.length === 0) {
        console.error('Error fetching clients or no clients found:', clientError);
        return;
    }

    const clientId = clients[0].id;
    console.log(`Found client ID: ${clientId}`);

    console.log('Attempting to create a case...');
    const newCase = {
        title: 'Test Case from Script',
        client_id: clientId,
        type: 'Civil',
        matter: 'Prueba',
        status: 'Abierto',
        description: 'Case created via test script'
    };

    const { data, error } = await supabase
        .from('cases')
        .insert(newCase)
        .select()
        .single();

    if (error) {
        console.error('Error creating case:', error);
    } else {
        console.log('Case created successfully:', data);
    }
}

testCreateCase();
