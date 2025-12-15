import React, { useState } from 'react';
import { supabase } from '@/services/supabase';
import { useApp } from '@/context/AppContext';
import { toast } from 'react-toastify';
import * as Icons from 'lucide-react';

// Types (Ideally move to types.ts later)
interface WebsiteBlock {
    type: string;
    data: any;
}
interface WebsitePage {
    slug: string;
    title: string;
    blocks: WebsiteBlock[];
}

// MOCK Wizard Component
const Wizard = ({ onComplete }: { onComplete: (data: any) => void }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        specialties: '',
        email: '',
        phone: '',
        tone: 'formal'
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    return (
        <div className="max-w-xl mx-auto py-10">
            <h2 className="text-2xl font-bold mb-6">Configura tu Sitio Web Legal</h2>

            {step === 1 && (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Nombre del Bufete</label>
                        <input name="name" className="w-full p-2 border rounded" placeholder="Ej: Perez & Asociados" onChange={handleChange} value={formData.name} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Especialidades (separadas por coma)</label>
                        <input name="specialties" className="w-full p-2 border rounded" placeholder="Civil, Penal, Corporativo..." onChange={handleChange} value={formData.specialties} />
                    </div>
                    <button onClick={() => setStep(2)} className="bg-slate-900 text-white px-4 py-2 rounded">Siguiente</button>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Email de Contacto</label>
                        <input name="email" className="w-full p-2 border rounded" onChange={handleChange} value={formData.email} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Teléfono</label>
                        <input name="phone" className="w-full p-2 border rounded" onChange={handleChange} value={formData.phone} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Tono de Comunicación</label>
                        <select name="tone" className="w-full p-2 border rounded" onChange={handleChange} value={formData.tone}>
                            <option value="formal">Formal y Corporativo</option>
                            <option value="modern">Moderno y Cercano</option>
                            <option value="aggressive">Defensa Agresiva</option>
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setStep(1)} className="text-slate-500 px-4 py-2">Atrás</button>
                        <button onClick={() => onComplete(formData)} className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2">
                            <Icons.Wand2 className="w-4 h-4" /> Generar con IA
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};


// Simple Block Renderer
const BlockRenderer = ({ block }: { block: WebsiteBlock }) => {
    switch (block.type) {
        case 'hero':
            return (
                <div className="bg-slate-900 text-white py-20 px-6 text-center">
                    <h1 className="text-4xl font-bold mb-4">{block.data.title}</h1>
                    <p className="text-xl text-slate-300 mb-8">{block.data.subtitle}</p>
                    {block.data.ctaText && (
                        <button className="bg-lex-gold text-slate-900 px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition">
                            {block.data.ctaText}
                        </button>
                    )}
                </div>
            );
        case 'practiceAreas':
            return (
                <div className="py-16 px-6 bg-white">
                    <h2 className="text-2xl font-bold text-center mb-10 text-slate-900">Áreas de Práctica</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        {(block.data.items || []).map((item: string, i: number) => (
                            <div key={i} className="p-6 border rounded-lg shadow-sm text-center">
                                <h3 className="font-semibold text-lg">{item}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            );
        case 'contact':
            return (
                <div className="py-16 px-6 bg-slate-50 text-center">
                    <h2 className="text-2xl font-bold mb-6">Contáctanos</h2>
                    <p className="text-lg mb-2">{block.data.phone}</p>
                    <p className="text-slate-600">{block.data.email}</p>
                </div>
            );
        default:
            return <div className="p-4 border border-dashed text-slate-400 text-center">Bloque desconocido: {block.type}</div>
    }
}


export default function WebsiteBuilder() {
    const { currentUser } = useApp();
    const [pages, setPages] = useState<WebsitePage[]>([]);
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState<'wizard' | 'editor'>('wizard');
    const [activePageSlug, setActivePageSlug] = useState('/');

    const handleGenerate = async (formData: any) => {
        setLoading(true);
        try {
            // Call Edge Function
            const { data, error } = await supabase.functions.invoke('website-generate', {
                body: { firmProfile: formData }
            });

            if (error) throw error;
            if (data?.pages) {
                setPages(data.pages);
                setMode('editor');
                toast.success('Sitio generado con éxito');
            }
        } catch (err: any) {
            console.error(err);
            toast.error('Error generando sitio: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePublish = async () => {
        toast.info("Publicando sitio... (Simulado)");
        setTimeout(() => toast.success("Sitio publicado en https://mi-bufete.praxislex.site"), 2000);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <Icons.Loader2 className="w-10 h-10 animate-spin text-slate-400 mb-4" />
                <p className="text-slate-500">Diseñando tu sitio web legal...</p>
                <p className="text-xs text-slate-400 mt-2">Nuestra IA está redactando textos y estructurando secciones.</p>
            </div>
        )
    }

    if (mode === 'wizard') {
        return <Wizard onComplete={handleGenerate} />;
    }

    const activePage = pages.find(p => p.slug === activePageSlug) || pages[0];

    return (
        <div className="flex h-screen bg-slate-100 overflow-hidden">
            {/* Sidebar Editor */}
            <div className="w-80 bg-white border-r border-slate-200 flex flex-col h-full">
                <div className="p-4 border-b">
                    <h2 className="font-bold flex items-center gap-2">
                        <Icons.Layout className="w-5 h-5" /> Editor Web
                    </h2>
                </div>

                {/* Pages List */}
                <div className="p-4 border-b">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase mb-2">Páginas</h3>
                    <div className="space-y-1">
                        {pages.map(p => (
                            <button
                                key={p.slug}
                                onClick={() => setActivePageSlug(p.slug)}
                                className={`w-full text-left px-3 py-2 rounded text-sm ${activePageSlug === p.slug ? 'bg-slate-100 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                {p.title}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Blocks List */}
                <div className="flex-1 overflow-y-auto p-4">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase mb-2">Bloques (Página Actual)</h3>
                    <div className="space-y-2">
                        {activePage?.blocks.map((b, i) => (
                            <div key={i} className="p-3 border rounded bg-slate-50 text-sm cursor-move hover:border-slate-300 transition group relative">
                                <div className="font-medium capitalize mb-1">{b.type}</div>
                                <div className="text-xs text-slate-500 truncate">{JSON.stringify(b.data).slice(0, 30)}...</div>
                                <button className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-blue-500">
                                    <Icons.Edit3 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-4 py-2 border border-dashed rounded text-slate-500 text-sm hover:bg-slate-50">
                        + Agregar Bloque
                    </button>
                </div>

                <div className="p-4 border-t bg-slate-50">
                    <button onClick={handlePublish} className="w-full bg-green-600 text-white py-2 rounded font-medium hover:bg-green-700 transition">
                        Publicar Sitio
                    </button>
                </div>
            </div>

            {/* Preview Area */}
            <div className="flex-1 overflow-y-auto relative">
                <div className="bg-white min-h-full shadow-xl mx-auto max-w-5xl my-8 rounded-lg overflow-hidden border border-slate-200">
                    {/* Browser Chrome Mock */}
                    <div className="bg-slate-100 border-b p-3 flex items-center gap-4">
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-400"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                            <div className="w-3 h-3 rounded-full bg-green-400"></div>
                        </div>
                        <div className="bg-white px-4 py-1 rounded text-xs text-slate-500 flex-1 text-center shadow-sm">
                            https://tu-bufete.praxislex.site{activePageSlug}
                        </div>
                    </div>

                    {/* Content Renderer */}
                    <div className="font-sans text-slate-800">
                        {activePage?.blocks.map((block, idx) => (
                            <BlockRenderer key={idx} block={block} />
                        ))}

                        {/* Legal Footer Auto-Generated */}
                        <div className="bg-slate-900 text-slate-500 py-8 px-6 text-sm text-center mt-auto">
                            <p className="mb-2">© {new Date().getFullYear()} {activePage?.title}. Todos los derechos reservados.</p>
                            <div className="flex justify-center gap-4 text-xs">
                                <a href="#" className="hover:text-white">Aviso Legal</a>
                                <a href="#" className="hover:text-white">Privacidad</a>
                                <a href="#" className="hover:text-white">Cookies</a>
                            </div>
                            <p className="mt-4 text-[10px] opacity-50">
                                Este sitio web no constituye asesoría legal directa. Contacte a un profesional.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
