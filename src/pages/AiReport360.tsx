import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { AIReportService } from '@/services/aiReportService';
import { AIReport } from '@/types';
import * as Icons from '@/components/Icons';
import { toast } from 'react-toastify';
import { clsx } from 'clsx';

const AiReport360: React.FC = () => {
    const { currentUser } = useApp();
    const [report, setReport] = useState<AIReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        // Determine Firm ID (assuming currentUser handles this or we pull from context)
        // For now, if no firmId on user, we might fallback or show error.
        // We'll assume currentUser.firmId exists based on types.ts (optional).
        const firmId = currentUser?.firmId || '00000000-0000-0000-0000-000000000000';

        if (firmId) {
            loadReport(firmId);
        } else {
            setLoading(false);
        }
    }, [currentUser]);

    const loadReport = async (firmId: string) => {
        try {
            const data = await AIReportService.getLatestReport(firmId);
            setReport(data);
        } catch (error) {
            console.error(error);
            toast.error("Error al cargar el último informe.");
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateValues = async () => {
        const firmId = currentUser?.firmId || '00000000-0000-0000-0000-000000000000';
        setGenerating(true);
        try {
            const { reportId } = await AIReportService.generateReport(firmId);

            // Start polling or subscribe (simple polling for V1)
            const interval = setInterval(async () => {
                const updated = await AIReportService.getLatestReport(firmId);
                if (updated && updated.status === 'completed') {
                    setReport(updated);
                    setGenerating(false);
                    clearInterval(interval);
                    toast.success("Informe generado exitosamente.");
                } else if (updated && updated.status === 'failed') {
                    setGenerating(false);
                    clearInterval(interval);
                    toast.error("Fallo al generar el informe.");
                }
            }, 3000); // Check every 3s

        } catch (error) {
            console.error(error);
            toast.error(`Error al iniciar generación del informe: ${(error as any).message || 'Verifique la consola'}`);
            setGenerating(false);
        }
    };

    if (loading) return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lex-gold"></div></div>;

    if (!report && !generating) {
        return (
            <div className="flex flex-col items-center justify-center p-12 min-h-[80vh] text-center max-w-2xl mx-auto">
                <div className="bg-blue-50 p-6 rounded-full mb-6 animate-pulse">
                    <Icons.Brain className="w-16 h-16 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2 font-serif">Informe IA 360</h1>
                <p className="text-slate-600 mb-8 text-lg">
                    Transforme los datos de su despacho en estrategia. Nuestra IA analizará
                    casos, plazos, rendimiento y riesgos para generar un diagnóstico completo.
                </p>
                <button
                    onClick={handleGenerateValues}
                    className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white px-8 py-4 rounded-xl font-semibold shadow-xl transition-all transform hover:scale-105 flex items-center gap-3 text-lg"
                >
                    <Icons.Sparkles className="w-6 h-6" />
                    Generar Diagnóstico Ahora
                </button>
                <p className="mt-4 text-xs text-slate-400">Analizando métricas de rendimiento, riesgos legales y salud financiera.</p>
            </div>
        );
    }

    if (generating) {
        return (
            <div className="flex flex-col items-center justify-center p-12 min-h-[80vh]">
                <div className="relative w-24 h-24 mb-6">
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-100 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-t-blue-600 rounded-full animate-spin"></div>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Escaneando Despacho...</h2>
                <p className="text-slate-500 animate-pulse">La IA está conectando puntos de datos críticos.</p>
            </div>
        );
    }

    // --- REPORT VIEW ---

    const healthColor = {
        'Green': 'bg-green-100 text-green-800 border-green-200',
        'Yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200',
        'Red': 'bg-red-100 text-red-800 border-red-200'
    }[report!.overviewHealth] || 'bg-slate-100 text-slate-800';

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h1 className="text-2xl font-bold text-slate-900 font-serif">Informe de Salud 360</h1>
                        <span className={clsx("px-3 py-1 rounded-full text-xs font-bold border uppercase", healthColor)}>
                            {report!.overviewHealth === 'Green' ? 'Saludable' : report!.overviewHealth === 'Yellow' ? 'Precaución' : 'Crítico'}
                        </span>
                    </div>
                    <p className="text-sm text-slate-500">Generado el {new Date(report!.createdAt).toLocaleString()} • ID: {report!.id.slice(0, 8)}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleGenerateValues}
                        className="px-4 py-2 text-sm bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        <Icons.RotateCw className="w-4 h-4" /> Regenerar
                    </button>
                    <button className="px-4 py-2 text-sm bg-lex-900 text-white rounded-lg hover:bg-lex-800 transition-colors flex items-center gap-2 shadow-sm">
                        <Icons.Download className="w-4 h-4" /> Exportar PDF
                    </button>
                </div>
            </div>

            {/* EXECUTIVE SUMMARY */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${report!.overviewHealth === 'Red' ? 'bg-red-500' : report!.overviewHealth === 'Yellow' ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
                    <Icons.Bot className="w-5 h-5 mr-2 text-indigo-600" />
                    Resumen Ejecutivo de IA
                </h3>
                <div className="prose prose-sm text-slate-600 max-w-none">
                    {report!.executiveSummary.split('\n').map((line, i) => (
                        <p key={i} className="mb-2">{line}</p>
                    ))}
                </div>
            </div>

            {/* KPIS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard icon={Icons.Briefcase} label="Casos Activos" value={report!.kpis.activeCases} subtext="En curso" color="blue" />
                <KpiCard icon={Icons.AlertCircle} label="En Riesgo" value={report!.kpis.casesAtRisk} subtext="Sin movimiento > 30d" color="red" />
                <KpiCard icon={Icons.CheckCircle2} label="Tareas Pendientes" value={report!.kpis.openTasks} subtext={`${report!.kpis.casesDelayed} con retraso`} color="orange" />
                <KpiCard icon={Icons.BarChart3} label="Score Productividad" value={`${report!.kpis.productivityScore}/100`} subtext="Basado en actividad" color="emerald" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* RISK ANALYSIS */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                        <Icons.Shield className="w-5 h-5 mr-2 text-red-600" />
                        Análisis de Riesgos Críticos
                    </h3>
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Caso / Asunto</th>
                                    <th className="px-4 py-3 font-medium">Riesgo</th>
                                    <th className="px-4 py-3 font-medium">Diagnóstico IA</th>
                                    <th className="px-4 py-3 font-medium">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {report!.riskAnalysis.map((risk, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-medium text-slate-800">{risk.caseTitle}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${risk.riskScore > 80 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                                                {risk.riskScore}/100
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600 max-w-xs">{risk.reason}</td>
                                        <td className="px-4 py-3 text-blue-600 font-medium">{risk.suggestedAction}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* IMPROVEMENT PLAN */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                        <Icons.Zap className="w-5 h-5 mr-2 text-yellow-500" />
                        Plan de Mejora
                    </h3>
                    <div className="space-y-3">
                        {report!.improvementPlan.map((item, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-0.5 rounded">Paso {item.step}</span>
                                    <span className={`text-xs font-semibold ${item.impact === 'High' ? 'text-green-600' : 'text-blue-500'}`}>Impacto {item.impact === 'High' ? 'Alto' : 'Medio'}</span>
                                </div>
                                <p className="text-sm font-medium text-slate-800 mb-2">{item.action}</p>
                                <div className="flex justify-between text-xs text-slate-500 border-t pt-2 mt-2">
                                    <span>Dueño: {item.ownerRole}</span>
                                    <span>{item.deadline}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const KpiCard = ({ icon: Icon, label, value, subtext, color }: any) => {
    const colorClasses = {
        blue: 'text-blue-600 bg-blue-50',
        red: 'text-red-600 bg-red-50',
        orange: 'text-orange-600 bg-orange-50',
        emerald: 'text-emerald-600 bg-emerald-50'
    }[color] || 'text-slate-600 bg-slate-50';

    return (
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center">
            <div className={`p-3 rounded-lg mr-4 ${colorClasses}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-slate-500 text-sm font-medium">{label}</p>
                <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
                <p className="text-xs text-slate-400">{subtext}</p>
            </div>
        </div>
    );
}

export default AiReport360;
