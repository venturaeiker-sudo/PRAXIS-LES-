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

        // Get User Firm
        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('firm_id')
            .eq('id', user.id)
            .single()

        if (!profile || !profile.firm_id) {
            // Return empty capabilities or default
            return new Response(JSON.stringify({ modules: [] }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            })
        }

        // Fetch enabled modules for this firm
        const { data: firmModules, error } = await supabaseClient
            .from('firm_modules')
            .select(`
        enabled,
        module:app_modules (
            id, key, name, route_base, min_role
        )
      `)
            .eq('firm_id', profile.firm_id)
            .eq('enabled', true)

        if (error) throw error

        // Transform to simple list of keys or objects
        const enabledModules = firmModules.map((fm: any) => ({
            key: fm.module.key,
            route: fm.module.route_base,
            name: fm.module.name
        }))

        return new Response(JSON.stringify({ modules: enabledModules }), {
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
