
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '.env');

// Simple .env parser
const parseEnv = () => {
    try {
        const content = fs.readFileSync(envPath, 'utf8');
        const env = {};
        content.split('\n').forEach(line => {
            const [key, value] = line.split('=');
            if (key && value) env[key.trim()] = value.trim();
        });
        return env;
    } catch (e) {
        console.error("Could not read .env file at", envPath);
        return {};
    }
};

const env = parseEnv();
const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
    console.error("Missing Supabase credentials in .env");
    process.exit(1);
}

const supabase = createClient(url, key);

const tablesToCheck = [
    'cases',
    'clients',
    'events',
    'documents',
    'invoices',
    'team_members',
    'profiles'
];

async function checkTables() {
    console.log("Checking tables...");

    for (const table of tablesToCheck) {
        const { error } = await supabase.from(table).select('id').limit(1);
        if (error) {
            console.log(`❌ Table '${table}' does not exist or is not specific accessible (Error: ${error.message})`);
        } else {
            console.log(`✅ Table '${table}' exists and is accessible.`);
        }
    }
}

checkTables();
