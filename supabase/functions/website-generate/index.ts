import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { prompt, firmProfile, outputFormat } = await req.json()

        // MOCK AI GENERATION for MVP
        // In a real scenario, this would call Gemini/OpenAI

        // Simulate generation delay
        await new Promise(r => setTimeout(r, 1500));

        const mockPages = [
            {
                slug: "/",
                title: "Inicio",
                page_type: "home",
                blocks: [
                    { type: "hero", data: { title: `${firmProfile.name || 'Bufete Legal'} - Expertos en Leyes`, subtitle: "Defensa con integridad y resultados.", ctaText: "Consulta Gratis", ctaHref: "#contact" } },
                    { type: "practiceAreas", data: { items: firmProfile.specialties || ["Derecho Civil", "Derecho Penal", "Consultoría"] } },
                    { type: "contact", data: { phone: firmProfile.phone || "+1 809 555 1234", email: firmProfile.email || "info@bufete.com" } }
                ]
            },
            {
                slug: "/about",
                title: "Nosotros",
                page_type: "about",
                blocks: [
                    { type: "hero", data: { title: "Nuestra Firma", subtitle: "Conoce nuestra historia y valores." } },
                    { type: "team", data: { members: [{ name: "Socio Fundador", role: "Abogado Senior", bio: "20 años de experiencia." }] } }
                ]
            }
        ];

        return new Response(JSON.stringify({ pages: mockPages, theme: { primaryColor: '#0f172a', font: 'Inter' } }), {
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
