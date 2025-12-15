
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../context/AppContext';
import { CaseStatus, View } from '../types';
import * as Icons from '../components/Icons';

interface DashboardProps {
    onChangeView?: (view: View) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onChangeView }) => {
    const navigate = useNavigate();
    const { cases, events, invoices, currentUser } = useApp();

    const handleNavigate = (view: View) => {
        // Map Views to Routes
        const routes: Record<string, string> = {
            [View.CASES]: '/cases',
            [View.CLIENTS]: '/clients',
            [View.CALENDAR]: '/calendar',
            [View.DOCUMENTS]: '/documents',
            [View.CHAT]: '/chat',
            [View.VIRTUAL_ROOM]: '/virtual-room',
            [View.ACCOUNTING]: '/accounting',
            [View.PROFESSIONALS]: '/team',
            [View.JURISPRUDENCE]: '/jurisprudence',
            [View.GENERATED_ACTS]: '/generated-acts',
            [View.MODELS]: '/models',
            [View.ANALYTICS]: '/analytics',
            [View.SECURITY]: '/security',
            [View.AI_EDITOR]: '/editor',
            [View.CLIENT_PORTAL]: '/portal',
            [View.USER_PROFILE]: '/profile',
            [View.SETTINGS]: '/settings',
        };

        const path = routes[view];
        if (path) {
            navigate(path);
        } else if (onChangeView) {
            onChangeView(view);
        } else {
            console.warn("No route for view:", view);
        }
    };

    const [greeting, setGreeting] = useState('');
    const [aiSuggestion, setAiSuggestion] = useState('');
    const [show2FABanner, setShow2FABanner] = useState(false);

    useEffect(() => {
        if (!currentUser) return;
        const is2FAEnabled = currentUser.twoFactorEnabled;
        const dismissedUntil = localStorage.getItem('praxis_2fa_reminder_dismissed');
        const isDismissed = dismissedUntil && new Date(dismissedUntil) > new Date();

        if (!is2FAEnabled && !isDismissed) {
            setShow2FABanner(true);
        } else {
            setShow2FABanner(false);
        }
    }, [currentUser]);

    const handleRemindLater = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        localStorage.setItem('praxis_2fa_reminder_dismissed', tomorrow.toISOString());
        setShow2FABanner(false);
        toast.info("Te recordaremos activar 2FA mañana.");
    };

    const activeCases = cases.filter(c => c.status !== CaseStatus.CLOSED && c.status !== CaseStatus.ARCHIVED).length;
    const upcomingHearings = events.filter(e => e.type === 'Hearing' && new Date(e.date) > new Date()).length;
    const pendingInvoices = invoices.filter(i => i.status === 'Pending').length;

    // Time-based greeting and proactive suggestions logic
    useEffect(() => {
        const hour = new Date().getHours();
        let timeGreeting = "Buenas noches";
        if (hour >= 5 && hour < 12) timeGreeting = "Buenos días";
        else if (hour >= 12 && hour < 19) timeGreeting = "Buenas tardes";
        setGreeting(timeGreeting);

        // Generate suggestion based on priority
        if (upcomingHearings > 0) {
            const nextHearing = events
                .filter(e => e.type === 'Hearing' && new Date(e.date) > new Date())
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

            if (nextHearing) {
                const hearingDate = new Date(nextHearing.date);
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);

                // Check if it's tomorrow (same day, month, year)
                const isTomorrow = hearingDate.getDate() === tomorrow.getDate() && hearingDate.getMonth() === tomorrow.getMonth();

                if (isTomorrow) {
                    setAiSuggestion(`Mañana tienes la audiencia para "${nextHearing.title}". ¿Quieres que preparemos el expediente?`);
                } else {
                    setAiSuggestion(`He notado que tienes una audiencia para "${nextHearing.title}" pronto. ¿Quieres revisar los detalles?`);
                }
                return;
            }
        }

        if (pendingInvoices > 0) {
            setAiSuggestion(`Hay ${pendingInvoices} facturas pendientes de cobro. Podría redactar correos de recordatorio para los clientes.`);
            return;
        }

        setAiSuggestion("Tu agenda parece despejada. ¿Te gustaría revisar nuevos modelos de contratos o jurisprudencia reciente?");

    }, [events, invoices]);

    // Revenue data matching specific visual projection request (Last 6 months)
    const revenueData = [
        { name: 'Ene', amount: 0 },
        { name: 'Feb', amount: 6500 },
        { name: 'Mar', amount: 13000 },
        { name: 'Abr', amount: 19500 },
        { name: 'May', amount: 26000 },
        { name: 'Jun', amount: 32000 },
    ];

    const statusCounts = cases.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const statusData = [
        { name: 'Abierto', value: statusCounts[CaseStatus.OPEN] || 0, color: '#3b82f6' },
        { name: 'En Proceso', value: statusCounts[CaseStatus.IN_PROGRESS] || 0, color: '#eab308' },
        { name: 'En Espera', value: statusCounts[CaseStatus.WAITING] || 0, color: '#94a3b8' },
        { name: 'Cerrado', value: statusCounts[CaseStatus.CLOSED] || 0, color: '#22c55e' },
    ].filter(d => d.value > 0);

    // Projection data (Next 6 months)
    const projectionData = [
        { month: 'Jul', amount: 28500 },
        { month: 'Ago', amount: 31000 },
        { month: 'Sep', amount: 33500 },
        { month: 'Oct', amount: 36000 },
        { month: 'Nov', amount: 39500 },
        { month: 'Dic', amount: 43000 },
    ];

    // Logic for Next Steps / Recommendations
    const getNextSteps = () => {
        const steps = [];

        // 1. Pending Hearings soon
        const soonHearings = events
            .filter(e => e.type === 'Hearing' && new Date(e.date) > new Date())
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 2);

        soonHearings.forEach(h => {
            steps.push({
                type: 'urgent',
                icon: Icons.Video,
                title: 'Preparar Audiencia',
                desc: `Audiencia para ${h.title} el ${new Date(h.date).toLocaleDateString()}`,
                action: View.CALENDAR
            });
        });

        // 2. Pending Invoices
        if (pendingInvoices > 0) {
            steps.push({
                type: 'action',
                icon: Icons.CreditCard,
                title: 'Gestión de Cobro',
                desc: `Tiene ${pendingInvoices} facturas pendientes. Enviar recordatorios.`,
                action: View.ACCOUNTING
            });
        }

        // 3. New Cases without documents
        const newCases = cases.filter(c => c.status === CaseStatus.OPEN).slice(0, 1);
        newCases.forEach(c => {
            steps.push({
                type: 'info',
                icon: Icons.FileText,
                title: 'Documentación Inicial',
                desc: `Generar poder y contrato para el caso: ${c.title}`,
                action: View.DOCUMENTS
            });
        });

        return steps;
    };

    const nextSteps = getNextSteps();

    const shortcuts = [
        { label: 'Audiencias', view: View.CALENDAR, icon: Icons.CalendarDays, color: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Sala Virtual', view: View.VIRTUAL_ROOM, icon: Icons.Video, color: 'text-pink-600', bg: 'bg-pink-50' },
        { label: 'Documentos', view: View.DOCUMENTS, icon: Icons.FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Actos Generados', view: View.GENERATED_ACTS, icon: Icons.FileCode, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Modelos', view: View.MODELS, icon: Icons.FileStack, color: 'text-teal-600', bg: 'bg-teal-50' },
    ];

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
            {/* 2FA Warning Banner */}
            {show2FABanner && (
                <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-lg shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div className="flex items-start">
                        <Icons.AlertCircle className="w-5 h-5 text-orange-600 mr-3 mt-0.5 flex-shrink-0" />
                        <div>
                            <h3 className="text-orange-800 font-bold text-sm">⚠️ Autenticación de Dos Factores (2FA) NO Activada</h3>
                            <p className="text-orange-700 text-sm mt-1">Tu cuenta NO está protegida adecuadamente. La autenticación de dos factores es OBLIGATORIA para cumplir con nuestras políticas de seguridad.</p>
                            <p className="text-orange-700 text-xs mt-1">Sin 2FA, tu cuenta es vulnerable a accesos no autorizados incluso si tu contraseña es robada.</p>
                        </div>
                    </div>
                    <div className="mt-4 md:mt-0 flex gap-3">
                        <button
                            onClick={handleRemindLater}
                            className="text-orange-700 text-sm font-medium hover:underline"
                        >
                            Recordar más tarde
                        </button>
                        <button
                            onClick={() => handleNavigate(View.SECURITY)}
                            className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold px-4 py-2 rounded shadow-sm transition-colors"
                        >
                            Activar 2FA Ahora
                        </button>
                    </div>
                </div>
            )}

            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">{greeting}, Carlos Ventura.</h2>
                    <p className="text-slate-500">Resumen de tu práctica.</p>
                </div>
                <div className="mt-4 md:mt-0 flex gap-3">
                    <button
                        onClick={() => handleNavigate(View.CASES)}
                        className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors font-medium shadow-sm"
                    >
                        <Icons.Plus className="w-4 h-4 mr-2" />
                        Nuevo caso
                    </button>
                </div>
            </div>

            {/* PraxisLex AI-OS Dashboard Widget */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[280px]">
                <div className="bg-lex-900 p-6 md:w-1/3 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-lex-gold opacity-10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="relative z-10">
                        <div className="flex items-center mb-3">
                            <div className="w-2 h-2 bg-cyan-400 rounded-full mr-2 animate-pulse"></div>
                            <span className="text-cyan-400 text-xs font-bold tracking-wider uppercase">PraxisLex AI-OS</span>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Asistente jurídico inteligente</h2>
                        <p className="text-slate-400 text-sm">Tu copiloto legal para redacción, análisis y gestión.</p>
                    </div>
                    <div className="mt-8 relative z-10">
                        <button onClick={() => handleNavigate(View.CHAT)} className="flex items-center text-xs text-slate-400 hover:text-white transition-colors">
                            <Icons.RotateCw className="w-3 h-3 mr-1" /> Reiniciar
                        </button>
                    </div>
                </div>

                <div className="p-6 md:w-2/3 flex flex-col bg-slate-50 relative">
                    <div className="flex-1 mb-4 space-y-4">
                        <div className="flex items-start animate-fadeIn">
                            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm text-sm text-slate-700 max-w-md">
                                <p className="font-bold text-lex-900 mb-1">¡{greeting}! Soy tu asistente jurídico.</p>
                                <p>{aiSuggestion}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 animate-fadeIn delay-100">
                            <button onClick={() => handleNavigate(View.CASES)} className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors shadow-sm flex items-center">
                                <Icons.Briefcase className="w-3 h-3 mr-1" /> Ver casos
                            </button>
                            <button onClick={() => handleNavigate(View.CLIENTS)} className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors shadow-sm flex items-center">
                                <Icons.Users className="w-3 h-3 mr-1" /> Ver clientes
                            </button>
                            <button onClick={() => handleNavigate(View.CASES)} className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors shadow-sm flex items-center">
                                <Icons.Plus className="w-3 h-3 mr-1" /> Crear caso
                            </button>
                        </div>
                    </div>

                    <div className="relative mt-auto">
                        <input
                            type="text"
                            placeholder="Escribe tu mensaje... (Enter para enviar, Shift+Enter para nueva línea)"
                            className="w-full bg-white border border-slate-300 rounded-xl pl-4 pr-12 py-3 focus:ring-2 focus:ring-lex-gold/50 outline-none shadow-sm text-sm"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    handleNavigate(View.CHAT);
                                }
                            }}
                        />
                        <div className="absolute right-2 top-2 flex gap-1">
                            <button
                                onClick={() => handleNavigate(View.CHAT)}
                                className="p-1.5 bg-lex-900 text-white rounded-lg hover:bg-lex-800 transition-colors shadow-sm"
                                title="Ir al chat completo"
                            >
                                <Icons.ArrowRight className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleNavigate(View.CHAT)}
                                className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300 transition-colors shadow-sm"
                                title="Hablar"
                            >
                                <Icons.Mic className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-lex-gold/50 transition-colors cursor-pointer group" onClick={() => handleNavigate(View.CASES)}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium text-sm uppercase tracking-wide">Casos activos</h3>
                        <span className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                            <Icons.Briefcase className="w-5 h-5" />
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{activeCases}</p>
                    <p className="text-xs text-slate-400 mt-2">En proceso judicial o extrajudicial</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-lex-gold/50 transition-colors cursor-pointer group" onClick={() => handleNavigate(View.CALENDAR)}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium text-sm uppercase tracking-wide">Vencimientos</h3>
                        <span className="p-2 bg-red-50 text-red-600 rounded-lg group-hover:bg-red-100 transition-colors">
                            <Icons.Clock className="w-5 h-5" />
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{events.filter(e => e.type === 'Deadline').length}</p>
                    <p className="text-xs text-slate-400 mt-2">Plazos fatales próximos</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-lex-gold/50 transition-colors cursor-pointer group" onClick={() => handleNavigate(View.CALENDAR)}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium text-sm uppercase tracking-wide">Audiencias</h3>
                        <span className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-100 transition-colors">
                            <Icons.CalendarDays className="w-5 h-5" />
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{upcomingHearings}</p>
                    <p className="text-xs text-slate-400 mt-2">Programadas este mes</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-lex-gold/50 transition-colors group">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium text-sm uppercase tracking-wide">Documentos</h3>
                        <span className="p-2 bg-green-50 text-green-600 rounded-lg group-hover:bg-green-100 transition-colors">
                            <Icons.FileText className="w-5 h-5" />
                        </span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">10</p>
                    <p className="text-xs text-slate-400 mt-2">Generados este mes</p>
                </div>
            </div>

            {/* Module Shortcuts - System Modules Grid */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">Módulos del Sistema</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[
                        { title: 'Casos Jurídicos', desc: 'Gestión de expedientes y litigios.', icon: Icons.Briefcase, view: View.CASES, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { title: 'Clientes', desc: 'CRM y gestión de contactos.', icon: Icons.Users, view: View.CLIENTS, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { title: 'Audiencias', desc: 'Calendario y vencimientos.', icon: Icons.CalendarDays, view: View.CALENDAR, color: 'text-purple-600', bg: 'bg-purple-50' },
                        { title: 'Documentos', desc: 'Gestión documental inteligente.', icon: Icons.FileText, view: View.DOCUMENTS, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                        { title: 'Asistente IA', desc: 'Chat jurídico y análisis.', icon: Icons.Bot, view: View.CHAT, color: 'text-cyan-600', bg: 'bg-cyan-50' },
                        { title: 'Sala Virtual', desc: 'Videoconferencias legales.', icon: Icons.Video, view: View.VIRTUAL_ROOM, color: 'text-pink-600', bg: 'bg-pink-50' },
                        { title: 'Contabilidad', desc: 'Facturación y finanzas.', icon: Icons.CreditCard, view: View.ACCOUNTING, color: 'text-amber-600', bg: 'bg-amber-50' },
                        { title: 'Equipo', desc: 'Colaboradores y permisos.', icon: Icons.Building, view: View.PROFESSIONALS, color: 'text-slate-600', bg: 'bg-slate-50' },
                        { title: 'Jurisprudencia', desc: 'Búsqueda legal y normativa.', icon: Icons.BookOpen, view: View.JURISPRUDENCE, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { title: 'Actos Generados', desc: 'Historial de documentos.', icon: Icons.FileCode, view: View.GENERATED_ACTS, color: 'text-teal-600', bg: 'bg-teal-50' },
                        { title: 'Modelos', desc: 'Plantillas y contratos.', icon: Icons.FileStack, view: View.MODELS, color: 'text-lime-600', bg: 'bg-lime-50' },
                        { title: 'Analytics', desc: 'Reportes y métricas.', icon: Icons.BarChart3, view: View.ANALYTICS, color: 'text-rose-600', bg: 'bg-rose-50' },
                        { title: 'Seguridad', desc: 'Accesos y auditoría.', icon: Icons.ShieldCheck, view: View.SECURITY, color: 'text-red-600', bg: 'bg-red-50' },
                        { title: 'Editor IA', desc: 'Redacción asistida.', icon: Icons.PenTool, view: View.AI_EDITOR, color: 'text-violet-600', bg: 'bg-violet-50' },
                        { title: 'Portal Cliente', desc: 'Vista externa.', icon: Icons.Globe, view: View.CLIENT_PORTAL, color: 'text-sky-600', bg: 'bg-sky-50' },
                        { title: 'Configuración', desc: 'Ajustes y Aprendizaje.', icon: Icons.Settings, view: View.SETTINGS, color: 'text-gray-600', bg: 'bg-gray-50' },
                    ].map((item, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleNavigate(item.view)}
                            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-lex-gold/50 transition-all flex flex-col items-start gap-3 group text-left h-full"
                        >
                            <div className="flex justify-between w-full">
                                <div className={`p-3 rounded-lg ${item.bg} ${item.color} group-hover:scale-110 transition-transform`}>
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <Icons.ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-lex-gold transition-colors" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm md:text-base group-hover:text-lex-gold transition-colors">{item.title}</h4>
                                <p className="text-slate-500 text-xs mt-1 leading-relaxed">{item.desc}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800">Ingresos Totales</h3>
                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">Últimos 6 meses</span>
                    </div>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} ticks={[0, 6500, 13000, 19500, 26000]} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                                    cursor={{ fill: '#f8fafc' }}
                                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Ingresos']}
                                />
                                <Bar dataKey="amount" fill="#1e293b" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96 flex flex-col">
                    <h3 className="text-lg font-bold text-slate-800 mb-6">Estado de Expedientes</h3>
                    <div className="flex-1 w-full flex flex-col md:flex-row items-center justify-center min-h-0">
                        <div className="w-full h-full md:w-2/3">
                            {statusData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {statusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex items-center justify-center h-full text-slate-400">Sin datos suficientes</div>
                            )}
                        </div>

                        <div className="mt-6 md:mt-0 md:ml-6 space-y-3 w-full md:w-1/3">
                            {statusData.map((d, i) => (
                                <div key={i} className="flex items-center text-sm p-2 rounded hover:bg-slate-50 transition-colors">
                                    <div className="w-3 h-3 rounded-full mr-3 shadow-sm" style={{ backgroundColor: d.color }}></div>
                                    <div className="flex flex-col">
                                        <span className="text-slate-700 font-semibold">{d.value}</span>
                                        <span className="text-slate-500 text-xs">{d.name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Financial Projection Table */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Proyección Financiera</h3>
                            <p className="text-slate-500 text-sm">Estimación próximos 6 meses</p>
                        </div>
                        <button className="text-lex-gold text-sm font-medium hover:underline">Ver reporte</button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="py-2 px-2">Mes</th>
                                    <th className="py-2 px-2">Estimado</th>
                                    <th className="py-2 px-2 text-right">Crecimiento</th>
                                </tr>
                            </thead>
                            <tbody>
                                {projectionData.slice(0, 4).map((data, index) => {
                                    const prevAmount = index === 0 ? revenueData[revenueData.length - 1].amount : projectionData[index - 1].amount;
                                    const growth = prevAmount !== 0 ? ((data.amount - prevAmount) / prevAmount * 100).toFixed(1) : '100';
                                    return (
                                        <tr key={data.month} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                            <td className="py-3 px-2 font-medium text-slate-700">{data.month}</td>
                                            <td className="py-3 px-2 font-bold text-slate-900">${data.amount.toLocaleString()}</td>
                                            <td className="py-3 px-2 text-right">
                                                <span className="inline-flex items-center text-green-600 text-sm font-medium bg-green-50 px-2 py-0.5 rounded">
                                                    +{growth}%
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Next Steps / Recommendations */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Próximos Pasos</h3>
                            <p className="text-slate-500 text-sm">Acciones recomendadas hoy</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                            <Icons.CheckCircle2 className="w-4 h-4 text-lex-gold" />
                        </div>
                    </div>

                    <div className="space-y-4 flex-1">
                        {nextSteps.length > 0 ? nextSteps.map((step, idx) => (
                            <div
                                key={idx}
                                onClick={() => handleNavigate(step.action)}
                                className={`p-4 rounded-lg border flex items-start cursor-pointer transition-all hover:shadow-md ${step.type === 'urgent' ? 'bg-orange-50 border-orange-100 hover:border-orange-200' :
                                    step.type === 'action' ? 'bg-blue-50 border-blue-100 hover:border-blue-200' :
                                        'bg-slate-50 border-slate-100 hover:border-slate-200'
                                    }`}
                            >
                                <div className={`p-2 rounded-full mr-3 flex-shrink-0 ${step.type === 'urgent' ? 'bg-orange-200 text-orange-700' :
                                    step.type === 'action' ? 'bg-blue-200 text-blue-700' :
                                        'bg-slate-200 text-slate-600'
                                    }`}>
                                    <step.icon className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className={`font-bold text-sm ${step.type === 'urgent' ? 'text-orange-800' :
                                        step.type === 'action' ? 'text-blue-800' :
                                            'text-slate-800'
                                        }`}>{step.title}</h4>
                                    <p className="text-xs text-slate-600 mt-1">{step.desc}</p>
                                </div>
                                <Icons.ChevronRight className="w-4 h-4 ml-auto text-slate-400 self-center" />
                            </div>
                        )) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                <Icons.CheckCircle2 className="w-12 h-12 mb-2 opacity-20" />
                                <p className="text-sm">¡Todo al día! No hay acciones pendientes.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
