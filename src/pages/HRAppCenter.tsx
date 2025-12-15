import React, { useState, useEffect } from 'react';
import { supabase } from '@/services/supabase';
import { useApp } from '@/context/AppContext';
import * as Icons from 'lucide-react';
import { toast } from 'react-toastify';
import { clsx } from 'clsx'; // Assuming clsx is installed or use template literals

// Types
export interface AppModule {
    id: string;
    key: string;
    name: string;
    description: string;
    category: string;
    is_core: boolean;
    route_base: string;
    min_plan: string;
    min_role: string;
    status: string;
}

export interface FirmModule {
    firm_id: string;
    module_id: string;
    enabled: boolean;
    enabled_at: string;
    settings: any;
}

const HRAppCenter: React.FC = () => {
    const { currentUser } = useApp();
    const [modules, setModules] = useState<AppModule[]>([]);
    const [firmModules, setFirmModules] = useState<Map<string, FirmModule>>(new Map());
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'core' | 'legal'>('all');

    // Simulate insights based on rules
    const [insights, setInsights] = useState<{ enabled: number, coreEnabled: number, legalEnabled: number, alerts: any[] }>({
        enabled: 0, coreEnabled: 0, legalEnabled: 0, alerts: []
    });

    useEffect(() => {
        fetchData();
    }, [currentUser]);

    const fetchData = async () => {
        if (!currentUser?.firmId) return;

        setLoading(true);
        try {
            // 1. Fetch Catalog (Mocking category 'hr' filtering if needed, or fetching all)
            const { data: allModules, error: modError } = await supabase
                .from('app_modules')
                .select('*')
                .eq('category', 'hr')
                .eq('status', 'active');

            if (modError) throw modError;

            // 2. Fetch Firm Status
            const { data: myModules, error: firmError } = await supabase
                .from('firm_modules')
                .select('*')
                .eq('firm_id', currentUser.firmId);

            if (firmError) throw firmError;

            setModules(allModules || []);

            // Map for easy lookup
            const fMap = new Map();
            (myModules || []).forEach((m: any) => fMap.set(m.module_id, m));
            setFirmModules(fMap);

            calculateInsights(allModules || [], fMap);

        } catch (error) {
            console.error(error);
            // Fallback Mock Data if DB is empty for demo
            mockFallback();
        } finally {
            setLoading(false);
        }
    };

    const mockFallback = () => {
        // Use the mock data we know should exist if migration ran
        // Or just leave empty to prompt user to run migration
        toast.info("Usando modo demostración (Base de datos pendiente)");
    };

    const calculateInsights = (mods: AppModule[], fMap: Map<string, FirmModule>) => {
        const enabled = mods.filter(m => fMap.get(m.id)?.enabled).length;
        const coreEnabled = mods.filter(m => m.is_core && fMap.get(m.id)?.enabled).length;
        const legalEnabled = mods.filter(m => !m.is_core && m.key.startsWith('legal_') && fMap.get(m.id)?.enabled).length;

        const alerts = [
            { level: 'alta', text: "Configura alertas de vencimiento de contratos y licencias para evitar líos legales internos." },
            { level: 'media', text: "Activa Horas Facturables si el bufete quiere medir productividad por caso." },
            { level: 'media', text: "Revisa pasivo de vacaciones mensualmente: deuda silenciosa." },
        ];

        setInsights({ enabled, coreEnabled, legalEnabled, alerts });
    };

    const toggleModule = async (module: AppModule, nextEnabled: boolean) => {
        if (!currentUser?.firmId) return;

        const current = firmModules.get(module.id);
        const optimistic = new Map(firmModules);
        optimistic.set(module.id, {
            firm_id: currentUser.firmId,
            module_id: module.id,
            enabled: nextEnabled,
            enabled_at: new Date().toISOString(),
            settings: current?.settings || {}
        });

        setFirmModules(optimistic); // Optimistic UI
        calculateInsights(modules, optimistic);

        try {
            const { error } = await supabase.from('firm_modules').upsert({
                firm_id: currentUser.firmId,
                module_id: module.id,
                enabled: nextEnabled,
                enabled_at: nextEnabled ? new Date().toISOString() : null,
                source: 'manual',
                settings: current?.settings || {}
            }, { onConflict: 'firm_id, module_id' });

            if (error) throw error;

            // Audit
            await supabase.from('firm_modules_audit').insert({
                firm_id: currentUser.firmId,
                module_id: module.id,
                action: nextEnabled ? 'enable' : 'disable',
                payload: { key: module.key }
            });

            toast.success(`Módulo ${module.name} ${nextEnabled ? 'activado' : 'desactivado'}`);

        } catch (err) {
            console.error(err);
            toast.error("Error actualizando módulo");
            setFirmModules(firmModules); // Revert to previous map
        }
    };

    const filteredModules = modules.filter(m => {
        if (filter === 'core') return m.is_core;
        if (filter === 'legal') return m.key.startsWith('legal_');
        return true;
    });

    const getIcon = (iconName: string) => {
        const LucideIcon = (Icons as any)[iconName] || Icons.Box;
        return <LucideIcon className="w-5 h-5" />;
    };

    return (
        <div className="p-8 max-w-7xl mx-auto font-sans text-slate-900">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold font-serif text-slate-900">App Center RRHH (Bufete)</h1>
                    <p className="text-slate-500 mt-2">
                        Activa módulos por firma, controla permisos y recibe alertas inteligentes para operar RRHH con enfoque legal.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Badge variant="secondary">Activos: {insights.enabled}</Badge>
                    <Badge variant="secondary">Core: {insights.coreEnabled}</Badge>
                    <Badge variant="secondary">Legal: {insights.legalEnabled}</Badge>
                </div>
            </div>

            {/* Insights Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
                <div className="mb-4">
                    <h3 className="text-lg font-semibold flex items-center">
                        <Icons.Sparkles className="w-5 h-5 mr-2 text-lex-gold" />
                        Insights inteligentes
                    </h3>
                </div>
                <div className="space-y-3">
                    {insights.alerts.map((a, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-4 p-3 rounded-lg bg-slate-50">
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded ${a.level === 'alta' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {a.level}
                                </span>
                                <span className="text-sm text-slate-700">{a.text}</span>
                            </div>
                            <button className="text-xs font-medium text-lex-600 hover:underline">Configurar</button>
                        </div>
                    ))}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-400">
                        Próximo paso: conectar estas alertas a datos reales (contratos, licencias, vacaciones, overtime).
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
                    {['all', 'core', 'legal'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setFilter(t as 'all' | 'core' | 'legal')} // Typed explicitly
                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${filter === t ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            {t === 'all' ? 'Todos' : t === 'core' ? 'Core RRHH' : 'Legal-Ready'}
                        </button>
                    ))}
                </div>
                <button
                    onClick={fetchData}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                    <Icons.RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {/* Grid */}
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredModules.map((m) => {
                    const fm = firmModules.get(m.id);
                    const enabled = !!fm?.enabled;

                    return (
                        <div key={m.id} className={`bg-white rounded-xl border transition-all duration-200 ${enabled ? 'border-green-200 shadow-sm ring-1 ring-green-500/10' : 'border-slate-200 shadow-sm opacity-90'
                            }`}>
                            <div className="p-6">
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <div className="flex items-center gap-3">
                                        {/* Icon placeholder if needed */}
                                        <div>
                                            <h3 className="text-base font-bold text-slate-900">{m.name}</h3>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{m.description}</p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={enabled}
                                        onChange={(e) => toggleModule(m, e)}
                                    />
                                </div>

                                <div className="flex flex-wrap gap-2 mt-4">
                                    {m.is_core ? (
                                        <Badge variant="default" className="bg-slate-800">CORE</Badge>
                                    ) : (
                                        <Badge variant="secondary">ADD-ON</Badge>
                                    )}
                                    {m.key.startsWith('legal_') && (
                                        <Badge variant="outline" className="border-lex-gold text-lex-900 bg-amber-50">BUFETE</Badge>
                                    )}
                                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200">
                                        Plan: {m.min_plan}
                                    </span>
                                </div>
                            </div>

                            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 rounded-b-xl flex items-center justify-between">
                                <button
                                    disabled={!enabled}
                                    className={`text-xs font-medium px-3 py-1.5 rounded transition-colors ${enabled ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' : 'text-slate-400 cursor-not-allowed'
                                        }`}
                                >
                                    Abrir
                                </button>
                                <button
                                    disabled={!enabled}
                                    className={`text-xs font-medium px-3 py-1.5 rounded transition-colors ${enabled ? 'text-slate-600 hover:bg-slate-200' : 'text-slate-300 cursor-not-allowed'
                                        }`}
                                >
                                    Configurar
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// Internal Components to replace shadcn/ui dependencies
const Badge: React.FC<{ variant?: 'default' | 'secondary' | 'outline', className?: string, children: React.ReactNode }> = ({ variant = 'default', className = '', children }) => {
    const base = "inline-flex items-center px-2 py-0.5 rounded textxs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2";
    const variants = {
        default: "bg-lex-900 text-white hover:bg-lex-800",
        secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
        outline: "text-slate-900 border border-slate-200 hover:bg-slate-100"
    };
    return <span className={clsx(base, variants[variant], className)}>{children}</span>;
}

const Switch: React.FC<{ checked: boolean, onChange: (checked: boolean) => void }> = ({ checked, onChange }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
            checked ? 'bg-green-500' : 'bg-slate-200',
            'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none'
        )}
    >
        <span
            aria-hidden="true"
            className={clsx(
                checked ? 'translate-x-5' : 'translate-x-0',
                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out'
            )}
        />
    </button>
);

export default HRAppCenter;
