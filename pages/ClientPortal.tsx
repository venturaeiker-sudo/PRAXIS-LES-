
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { LegalCase, Event, Invoice, Document } from '../types';

const ClientPortal: React.FC = () => {
    // Simulating logged-in client "Carlos Ventura" (ID: 4 based on mockData)
    const SIMULATED_CLIENT_ID = '4';
    const CLIENT_NAME = "Carlos Ventura";

    const { cases, events, invoices, documents } = useApp();
    const [activeTab, setActiveTab] = useState<'Casos' | 'Audiencias' | 'Facturación' | 'Documentos' | 'Mensajes'>('Casos');
    const [selectedItem, setSelectedItem] = useState<any | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Filter Data for this specific client
    const clientCases = cases.filter(c => c.clientId === SIMULATED_CLIENT_ID);
    const clientEvents = events.filter(e => {
        const caseIds = clientCases.map(c => c.id);
        return e.caseId && caseIds.includes(e.caseId);
    });
    const clientInvoices = invoices.filter(i => i.clientId === SIMULATED_CLIENT_ID);
    const clientDocs = documents.filter(d => {
         const caseIds = clientCases.map(c => c.id);
         return d.caseId && caseIds.includes(d.caseId);
    });

    // Stats
    const totalPending = clientInvoices.filter(i => i.status === 'Pending').reduce((acc, curr) => acc + curr.amount, 0);
    const totalPaid = clientInvoices.filter(i => i.status === 'Paid').reduce((acc, curr) => acc + curr.amount, 0);
    const activeCasesCount = clientCases.filter(c => c.status !== 'Cerrado' && c.status !== 'Archivado').length;
    const upcomingHearingsCount = clientEvents.filter(e => e.type === 'Hearing' && new Date(e.date) > new Date()).length;

    const handleItemClick = (item: any) => {
        setSelectedItem(item);
        setIsDetailOpen(true);
    };

    const renderContent = () => {
        switch(activeTab) {
            case 'Casos':
                return (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
                                <tr>
                                    <th className="p-4">Expediente</th>
                                    <th className="p-4">Título</th>
                                    <th className="p-4">Materia</th>
                                    <th className="p-4">Juzgado</th>
                                    <th className="p-4">Etapa</th>
                                    <th className="p-4">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {clientCases.map(c => (
                                    <tr 
                                        key={c.id} 
                                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                                        onClick={() => handleItemClick(c)}
                                    >
                                        <td className="p-4">
                                            <div className="font-mono text-sm text-slate-500 font-bold">{c.id}</div>
                                            <div className="text-xs text-slate-400 mt-1">Creado: {new Date(c.createdAt).toLocaleDateString()}</div>
                                        </td>
                                        <td className="p-4 font-medium text-slate-900">{c.title}</td>
                                        <td className="p-4 text-sm text-slate-600 capitalize">{c.matter || c.type}</td>
                                        <td className="p-4 text-sm text-slate-600 capitalize">{c.court || 'N/A'}</td>
                                        <td className="p-4 text-sm text-slate-600 capitalize">{c.stage || 'N/A'}</td>
                                        <td className="p-4">
                                            <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                                                c.status === 'Abierto' ? 'bg-blue-100 text-blue-700' :
                                                c.status === 'En Proceso' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-slate-100 text-slate-700'
                                            }`}>
                                                {c.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {clientCases.length === 0 && <div className="p-8 text-center text-slate-400">No tienes casos registrados.</div>}
                    </div>
                );
            case 'Audiencias':
                 return (
                    <div className="space-y-4">
                        {clientEvents.length === 0 && <p className="text-slate-400">No hay audiencias programadas.</p>}
                        {clientEvents.map(e => (
                            <div key={e.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="bg-purple-100 p-2 rounded-lg text-purple-700">
                                        <Icons.CalendarDays className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900">{e.title}</h4>
                                        <p className="text-sm text-slate-600">{new Date(e.date).toLocaleDateString()} - {new Date(e.date).toLocaleTimeString()}</p>
                                    </div>
                                </div>
                                <span className="text-xs font-mono text-slate-400">{e.type}</span>
                            </div>
                        ))}
                    </div>
                 );
            case 'Facturación':
                return (
                    <div className="space-y-4">
                         {clientInvoices.length === 0 && <p className="text-slate-400">No hay facturas registradas.</p>}
                         {clientInvoices.map(inv => (
                             <div key={inv.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex justify-between items-center">
                                 <div>
                                     <h4 className="font-bold text-slate-900">Factura #{inv.number}</h4>
                                     <p className="text-sm text-slate-600">Fecha: {inv.date}</p>
                                 </div>
                                 <div className="text-right">
                                     <p className="font-bold text-lg">RD$ {inv.amount.toLocaleString()}</p>
                                     <span className={`text-xs px-2 py-1 rounded-full ${inv.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                         {inv.status === 'Paid' ? 'Pagado' : 'Pendiente'}
                                     </span>
                                 </div>
                             </div>
                         ))}
                    </div>
                );
            case 'Documentos':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {clientDocs.length === 0 && <p className="text-slate-400 col-span-2">No hay documentos compartidos.</p>}
                        {clientDocs.map(doc => (
                            <div key={doc.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:border-lex-gold/50 cursor-pointer transition-colors flex items-center gap-3">
                                <Icons.FileText className="w-8 h-8 text-slate-400" />
                                <div className="overflow-hidden">
                                    <h4 className="font-bold text-slate-900 truncate">{doc.title}</h4>
                                    <p className="text-xs text-slate-500">{doc.date} • {doc.type}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                );
            case 'Mensajes':
                return (
                    <div className="bg-white h-96 rounded-xl border border-slate-200 flex flex-col items-center justify-center p-8 text-center">
                        <Icons.MessageSquareText className="w-12 h-12 text-slate-300 mb-4" />
                        <h3 className="font-bold text-slate-800">Mensajería Directa</h3>
                        <p className="text-slate-500 max-w-sm mb-6">Envía mensajes seguros a tu abogado directamente desde aquí.</p>
                        <button className="bg-lex-900 text-white px-6 py-2 rounded-lg hover:bg-lex-800 transition-colors">
                            Iniciar Conversación
                        </button>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Portal del Cliente</h2>
                    <p className="text-slate-500">Vista simulada para: <span className="font-semibold text-lex-gold">{CLIENT_NAME}</span></p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                    <p className="text-2xl font-bold text-lex-gold">{activeCasesCount}</p>
                    <p className="text-xs text-slate-500 uppercase mt-1">Casos Activos</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                     <p className="text-2xl font-bold text-slate-900">{upcomingHearingsCount}</p>
                    <p className="text-xs text-slate-500 uppercase mt-1">Próx. Audiencias</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                     <p className="text-2xl font-bold text-red-600">RD$ {totalPending.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 uppercase mt-1">Saldo Pendiente</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-center">
                     <p className="text-2xl font-bold text-green-600">RD$ {totalPaid.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 uppercase mt-1">Total Pagado</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit mb-6">
                {['Casos', 'Audiencias', 'Facturación', 'Documentos', 'Mensajes'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            activeTab === tab 
                                ? 'bg-white text-lex-900 shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        {tab === 'Casos' ? 'Mis Casos' : tab}
                    </button>
                ))}
            </div>

            {/* Dynamic Content */}
            <div className="flex-1">
                {renderContent()}
            </div>

            {/* Detail Modal */}
            <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Detalle del Expediente">
                {selectedItem && (
                    <div className="space-y-4">
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <h4 className="font-bold text-lg text-lex-900">{selectedItem.title}</h4>
                            <p className="font-mono text-sm text-slate-500 mb-2">{selectedItem.id}</p>
                            <p className="text-sm text-slate-700">{selectedItem.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-slate-500 uppercase">Materia</label>
                                <p className="font-medium capitalize">{selectedItem.matter || selectedItem.type}</p>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 uppercase">Estado</label>
                                <p className="font-medium capitalize">{selectedItem.status}</p>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 uppercase">Juzgado</label>
                                <p className="font-medium capitalize">{selectedItem.court || 'N/A'}</p>
                            </div>
                            <div>
                                <label className="block text-xs text-slate-500 uppercase">Etapa</label>
                                <p className="font-medium capitalize">{selectedItem.stage || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="pt-4 flex justify-end">
                            <button onClick={() => setIsDetailOpen(false)} className="text-slate-500 hover:text-slate-700">Cerrar</button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ClientPortal;
