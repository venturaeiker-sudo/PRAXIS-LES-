import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { PlanTier } from '@/types';

// Mock Data for Admin Panel
const SUBSCRIPTIONS_DATA = [
    { id: '1', firm: 'Bufete Rodríguez & Asoc.', plan: PlanTier.BOUTIQUE, status: 'Active', users: 5, revenue: 79, joined: '2024-01-15' },
    { id: '2', firm: 'Lic. María Pérez', plan: PlanTier.SOLO, status: 'Active', users: 1, revenue: 29, joined: '2024-02-10' },
    { id: '3', firm: 'LexCorporativo Global', plan: PlanTier.ELITE, status: 'Active', users: 25, revenue: 199, joined: '2023-11-05' },
    { id: '4', firm: 'Consultores Jurídicos DR', plan: PlanTier.BOUTIQUE, status: 'Past Due', users: 4, revenue: 79, joined: '2024-03-01' },
    { id: '5', firm: 'Abogados Independientes', plan: PlanTier.SOLO, status: 'Canceled', users: 1, revenue: 0, joined: '2024-01-20' },
];

const AdminDashboard: React.FC = () => {
    // Basic metrics
    const totalRevenue = SUBSCRIPTIONS_DATA.reduce((acc, curr) => acc + (curr.status === 'Active' ? curr.revenue : 0), 0);
    const activeSubs = SUBSCRIPTIONS_DATA.filter(s => s.status === 'Active').length;

    const [searchTerm, setSearchTerm] = useState('');

    const filteredSubs = SUBSCRIPTIONS_DATA.filter(sub =>
        sub.firm.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 font-serif">Super Admin Panel</h1>
                    <p className="text-slate-500">Gestión de suscripciones y métricas de plataforma.</p>
                </div>
                <div className="flex space-x-3">
                    <button className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 flex items-center">
                        <Icons.Download className="w-4 h-4 mr-2" /> Exportar Reporte
                    </button>
                    <button className="px-4 py-2 bg-lex-900 text-white rounded-lg hover:bg-lex-800 flex items-center">
                        <Icons.Plus className="w-4 h-4 mr-2" /> Nueva Firma Manual
                    </button>
                </div>
            </header>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-slate-500 uppercase">MRR (Ingresos Mensuales)</h3>
                        <Icons.DollarSign className="w-5 h-5 text-green-500" />
                    </div>
                    <p className="text-3xl font-bold text-slate-900">${totalRevenue.toLocaleString()}</p>
                    <p className="text-xs text-green-600 mt-2 flex items-center">
                        <Icons.TrendingUp className="w-3 h-3 mr-1" /> +12% vs mes anterior
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-slate-500 uppercase">Suscripciones Activas</h3>
                        <Icons.Users className="w-5 h-5 text-blue-500" />
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{activeSubs}</p>
                    <p className="text-xs text-slate-400 mt-2">De {SUBSCRIPTIONS_DATA.length} totales</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-slate-500 uppercase">Churn Rate</h3>
                        <Icons.Activity className="w-5 h-5 text-red-500" />
                    </div>
                    <p className="text-3xl font-bold text-slate-900">2.4%</p>
                    <p className="text-xs text-slate-400 mt-2">Bajo control</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-slate-500 uppercase">Firma Más Reciente</h3>
                        <Icons.Star className="w-5 h-5 text-lex-gold" />
                    </div>
                    <p className="text-lg font-bold text-slate-900 truncate">Bufete Rodríguez...</p>
                    <p className="text-xs text-slate-400 mt-2">Hace 2 horas</p>
                </div>
            </div>

            {/* Subscriptions Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-900">Listado de Firmas</h2>
                    <div className="relative">
                        <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Buscar firma..."
                            className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-lex-gold focus:border-transparent w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                            <th className="px-6 py-4 font-semibold">Firma / Cliente</th>
                            <th className="px-6 py-4 font-semibold">Plan</th>
                            <th className="px-6 py-4 font-semibold">Estado</th>
                            <th className="px-6 py-4 font-semibold">Usuarios</th>
                            <th className="px-6 py-4 font-semibold">Ingresos</th>
                            <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredSubs.map((sub) => (
                            <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                    <p className="font-medium text-slate-900">{sub.firm}</p>
                                    <p className="text-xs text-slate-500">ID: {sub.id}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border
                                        ${sub.plan === PlanTier.ELITE ? 'bg-slate-900 text-white border-slate-900' :
                                            sub.plan === PlanTier.BOUTIQUE ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                                'bg-slate-100 text-slate-600 border-slate-200'}
                                    `}>
                                        {sub.plan}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                                        ${sub.status === 'Active' ? 'text-green-700 bg-green-50' :
                                            sub.status === 'Past Due' ? 'text-orange-700 bg-orange-50' :
                                                'text-slate-500 bg-slate-100'}
                                    `}>
                                        <span className={`w-1.5 h-1.5 rounded-full mr-2 ${sub.status === 'Active' ? 'bg-green-500' :
                                                sub.status === 'Past Due' ? 'bg-orange-500' : 'bg-slate-400'
                                            }`}></span>
                                        {sub.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-600 text-sm">
                                    {sub.users}
                                </td>
                                <td className="px-6 py-4 text-slate-900 font-medium">
                                    ${sub.revenue}/mo
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button className="text-slate-400 hover:text-lex-900 transition-colors">
                                        <Icons.MoreHorizontal className="w-5 h-5 ml-auto" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="p-4 border-t border-slate-100 flex justify-center">
                    <button className="text-sm text-lex-600 hover:text-lex-800 font-medium">Ver todas las suscripciones</button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
