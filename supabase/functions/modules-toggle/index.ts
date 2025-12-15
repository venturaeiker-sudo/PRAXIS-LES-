import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        const {
            data: { user },
        } = await supabaseClient.auth.getUser()

        if (!user) throw new Error('Unauthenticated')

        const { moduleId, enable } = await req.json()

        if (!moduleId || typeof enable !== 'boolean') {
            return new Response(JSON.stringify({ error: 'Missing moduleId or enable status' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            })
        }

        // Get User Profile to find Firm ID
        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('firm_id, role')
            .eq('id', user.id)
            .single()

        if (!profile || !profile.firm_id) {
            throw new Error('User has no firm')
        }

        // Check permissions (Only Admin/FirmAdmin can toggle modules)
        // Adjust role check based on your specific roles
        if (profile.role !== 'ADMIN_DESPACHO' && profile.role !== 'SUPERADMIN') {
            throw new Error('Unauthorized: Only Admins can manage modules')
        }

        // Check if module exists and requirements (e.g. Plan)
        // For MVP, we just toggle. Real world: Check 'app_modules.min_role' vs 'firm_subscriptions'

        // Upsert firm_modules
        const { data, error } = await supabaseClient
            .from('firm_modules')
            .upsert({
                firm_id: profile.firm_id,
                module_id: moduleId,
                enabled: enable,
                // IF enabling, set enabled_at, else keep it? Or reset?
                enabled_at: enable ? new Date().toISOString() : null,
                source: 'manual' // or 'admin' 
            }, { onConflict: 'firm_id, module_id' })
            .select()

        if (error) throw error

        return new Response(JSON.stringify({ data }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        })

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }
})
