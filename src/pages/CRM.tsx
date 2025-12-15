import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { CRMLead, CRMDeal, CRMStage } from '@/types';
import * as Icons from 'lucide-react';
import Modal from '@/components/Modal';
import { toast } from 'react-toastify';

// Mock Data
const MOCK_STAGES: CRMStage[] = [
    { id: '1', name: 'Nuevo', color: 'bg-blue-500', position: 1 },
    { id: '2', name: 'Contactado', color: 'bg-yellow-500', position: 2 },
    { id: '3', name: 'Propuesta', color: 'bg-purple-500', position: 3 },
    { id: '4', name: 'Negociación', color: 'bg-orange-500', position: 4 },
    { id: '5', name: 'Ganado', color: 'bg-green-500', position: 5 },
];

const MOCK_DEALS: CRMDeal[] = [
    { id: '101', firmId: '1', leadId: 'l1', stageId: '1', title: 'Divorcio Express - Martinez', amount: 25000, probability: 20, createdAt: new Date().toISOString() },
    { id: '102', firmId: '1', leadId: 'l2', stageId: '3', title: 'Contrato Compraventa', amount: 15000, probability: 60, createdAt: new Date().toISOString() },
];

const MOCK_LEADS: CRMLead[] = [
    { id: 'l1', firmId: '1', fullName: 'Juan Martinez', email: 'juan@email.com', phone: '809-555-0101', status: 'Nuevo', createdAt: new Date().toISOString() },
    { id: 'l2', firmId: '1', fullName: 'Inmobiliaria ACME', email: 'contacto@acme.com', phone: '809-555-0202', source: 'Referido', status: 'Propuesta', createdAt: new Date().toISOString() },
];

const CRM: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'pipeline' | 'leads' | 'activities'>('pipeline');
    const [deals, setDeals] = useState<CRMDeal[]>(MOCK_DEALS);
    const [leads, setLeads] = useState<CRMLead[]>(MOCK_LEADS);
    const [stages] = useState<CRMStage[]>(MOCK_STAGES);

    // Simple Drag and Drop could be added here later (dnd-kit)

    return (
        <div className="h-full flex flex-col p-6 max-w-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 font-serif flex items-center">
                        <Icons.Users className="w-6 h-6 mr-2 text-lex-gold" />
                        CRM Jurídico
                    </h1>
                    <p className="text-sm text-slate-500">Gestiona leads y oportunidades de negocio.</p>
                </div>
                <div className="flex space-x-3">
                    <button className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 text-sm font-medium hover:bg-slate-50 flex items-center">
                        <Icons.Filter className="w-4 h-4 mr-2" />
                        Filtros
                    </button>
                    <button className="px-4 py-2 bg-lex-900 text-white rounded-lg text-sm font-medium hover:bg-lex-800 shadow-sm flex items-center">
                        <Icons.Plus className="w-4 h-4 mr-2" />
                        Nuevo Lead
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 mb-6">
                <button
                    onClick={() => setActiveTab('pipeline')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'pipeline' ? 'border-lex-gold text-lex-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Pipeline
                </button>
                <button
                    onClick={() => setActiveTab('leads')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'leads' ? 'border-lex-gold text-lex-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Prospectos
                </button>
                <button
                    onClick={() => setActiveTab('activities')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'activities' ? 'border-lex-gold text-lex-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Actividades
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-x-auto">
                {activeTab === 'pipeline' && (
                    <div className="flex gap-4 h-full pb-4 min-w-[1000px]">
                        {stages.map(stage => {
                            const stageDeals = deals.filter(d => d.stageId === stage.id);
                            const totalAmount = stageDeals.reduce((sum, d) => sum + d.amount, 0);

                            return (
                                <div key={stage.id} className="w-80 flex-shrink-0 flex flex-col bg-slate-50 rounded-xl border border-slate-200 max-h-full">
                                    <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white rounded-t-xl">
                                        <div className="flex items-center">
                                            <span className={`w-3 h-3 rounded-full mr-2 ${stage.name === 'Ganado' ? 'bg-green-500' : 'bg-lex-gold'}`}></span>
                                            <h3 className="font-semibold text-slate-800 text-sm">{stage.name}</h3>
                                            <span className="ml-2 bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{stageDeals.length}</span>
                                        </div>
                                        <span className="text-xs font-mono text-slate-500">${totalAmount.toLocaleString()}</span>
                                    </div>
                                    <div className="p-2 space-y-2 overflow-y-auto flex-1 custom-scrollbar">
                                        {stageDeals.map(deal => (
                                            <div key={deal.id} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                                                <h4 className="text-sm font-medium text-slate-900 mb-1 group-hover:text-lex-600">{deal.title}</h4>
                                                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                                                    <span>{leads.find(l => l.id === deal.leadId)?.fullName}</span>
                                                    <span>${deal.amount.toLocaleString()}</span>
                                                </div>
                                                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${deal.probability > 50 ? 'bg-green-50 border-green-100 text-green-700' : 'bg-yellow-50 border-yellow-100 text-yellow-700'
                                                        }`}>
                                                        {deal.probability}% Prob.
                                                    </span>
                                                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button className="p-1 hover:bg-slate-100 rounded text-slate-500">
                                                            <Icons.Phone className="w-3 h-3" />
                                                        </button>
                                                        <button className="p-1 hover:bg-slate-100 rounded text-slate-500">
                                                            <Icons.Mail className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="p-2 border-t border-slate-200">
                                        <button className="w-full py-1.5 text-xs text-slate-500 hover:bg-slate-200 hover:text-slate-800 rounded-lg transition-colors border border-dashed border-slate-300">
                                            + Añadir Trato
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'leads' && (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Nombre</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Contacto</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fuente</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Estado</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {leads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 mr-3">
                                                    {lead.fullName.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-slate-900">{lead.fullName}</div>
                                                    <div className="text-xs text-slate-500">{lead.company}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-slate-900">{lead.email}</div>
                                            <div className="text-xs text-slate-500">{lead.phone}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                            {lead.source || 'Directo'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => toast.success('Función de conversión próximamente')}
                                                className="text-green-600 hover:text-green-900 mr-3 font-semibold"
                                            >
                                                Convertir
                                            </button>
                                            <button className="text-lex-600 hover:text-lex-900 mr-3">Editar</button>
                                            <button className="text-red-600 hover:text-red-900">Borrar</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'activities' && (
                    <div className="flex items-center justify-center h-64 text-slate-400">
                        <div className="text-center">
                            <Icons.Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>Registro de actividades próximamente</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CRM;
