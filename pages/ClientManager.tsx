
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Client } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

const ClientManager: React.FC = () => {
    const { clients, invoices, addClient, updateClient, deleteClient } = useApp();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [formData, setFormData] = useState<Partial<Client>>({});

    // Enhanced search logic for Name, RNC/ID, and Email
    const filteredClients = clients.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.secondaryEmail && c.secondaryEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.identification && c.identification.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleOpenModal = (c?: Client) => {
        if (c) {
            setEditingClient(c);
            setFormData(c);
        } else {
            setEditingClient(null);
            setFormData({ status: 'Active', type: 'Persona Física' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalData = {
            ...formData,
            id: editingClient ? editingClient.id : Date.now().toString()
        } as Client;

        if (editingClient) {
            updateClient(finalData);
            toast.success("Cliente actualizado");
        } else {
            addClient(finalData);
            toast.success("Cliente registrado");
        }
        setIsModalOpen(false);
    };

    // Helper to calculate client financials
    const getClientFinancials = (clientId: string) => {
        const clientInvoices = invoices.filter(inv => inv.clientId === clientId);
        const totalBilled = clientInvoices.reduce((sum, inv) => sum + inv.amount, 0);
        const totalPending = clientInvoices
            .filter(inv => inv.status === 'Pending' || inv.status === 'Overdue')
            .reduce((sum, inv) => sum + inv.amount, 0);
        const totalPaid = totalBilled - totalPending;
        const paidPercentage = totalBilled > 0 ? (totalPaid / totalBilled) * 100 : 0;
        
        return { totalBilled, totalPending, totalPaid, paidPercentage, invoiceCount: clientInvoices.length };
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Clientes</h2>
                    <p className="text-slate-500">Administra tu cartera de clientes</p>
                </div>
                <button onClick={() => handleOpenModal()} className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800 transition-colors">
                    <Icons.Plus className="w-4 h-4 mr-2" />
                    Nuevo Cliente
                </button>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6">
                 <div className="relative">
                    <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre, Cédula/RNC o correo electrónico..."
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg outline-none focus:border-lex-gold"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* List View */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
                        <tr>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">RNC/ID</th>
                            <th className="p-4">Actividad Financiera</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredClients.map(client => {
                            const financials = getClientFinancials(client.id);
                            return (
                                <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold mr-3 border border-slate-200">
                                                {getInitials(client.name)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900">{client.name}</div>
                                                <div className="text-xs text-slate-500 flex items-center gap-2">
                                                    <span className="bg-slate-100 px-1.5 rounded">{client.type}</span>
                                                    {client.nationality && <span>• {client.nationality}</span>}
                                                </div>
                                                <div className="text-xs text-slate-400 mt-1">{client.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 font-mono text-sm text-slate-600 align-top">
                                        {client.identification || 'N/A'}
                                        <div className="text-xs text-slate-400 mt-1">{client.phone}</div>
                                    </td>
                                    <td className="p-4 align-top">
                                        {/* Integrated Financial Summary */}
                                        <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg min-w-[200px]">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-slate-500">Total Facturado:</span>
                                                <span className="font-semibold text-slate-900">${financials.totalBilled.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-xs mb-2">
                                                <span className="text-slate-500">Pendiente:</span>
                                                <span className={`font-semibold ${financials.totalPending > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                    ${financials.totalPending.toLocaleString()}
                                                </span>
                                            </div>
                                            {/* Progress Bar */}
                                            <div className="w-full bg-slate-200 rounded-full h-1.5 mb-1">
                                                <div 
                                                    className={`h-1.5 rounded-full ${financials.paidPercentage === 100 ? 'bg-green-500' : 'bg-blue-500'}`} 
                                                    style={{ width: `${financials.paidPercentage}%` }}
                                                ></div>
                                            </div>
                                            <div className="text-[10px] text-slate-400 text-right">
                                                {financials.paidPercentage.toFixed(0)}% Pagado
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-right align-top">
                                        <div className="flex justify-end gap-2 mt-2">
                                            <button onClick={() => handleOpenModal(client)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                                <Icons.Settings className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => deleteClient(client.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                 {filteredClients.length === 0 && (
                    <div className="p-12 text-center text-slate-400 flex-1 flex flex-col justify-center items-center">
                        <Icons.Search className="w-12 h-12 mb-4 opacity-20" />
                        <p>No se encontraron clientes.</p>
                    </div>
                )}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingClient ? "Editar Cliente" : "Nuevo Cliente"}>
                {editingClient && (
                    <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-inner">
                        <div className="flex items-center mb-3">
                            <Icons.CreditCard className="w-4 h-4 text-lex-gold mr-2" />
                            <h4 className="text-sm font-bold text-slate-800">Resumen Financiero</h4>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                             <div className="bg-white p-3 rounded-lg border border-slate-100 text-center shadow-sm">
                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Facturado</p>
                                <p className="font-bold text-sm text-slate-900 mt-1">${getClientFinancials(editingClient.id).totalBilled.toLocaleString()}</p>
                             </div>
                             <div className="bg-white p-3 rounded-lg border border-slate-100 text-center shadow-sm">
                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Pagado</p>
                                <p className="font-bold text-sm text-green-600 mt-1">${getClientFinancials(editingClient.id).totalPaid.toLocaleString()}</p>
                             </div>
                             <div className="bg-white p-3 rounded-lg border border-slate-100 text-center shadow-sm">
                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Pendiente</p>
                                <p className={`font-bold text-sm mt-1 ${getClientFinancials(editingClient.id).totalPending > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                                    ${getClientFinancials(editingClient.id).totalPending.toLocaleString()}
                                </p>
                             </div>
                        </div>
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Tipo de Cliente</label>
                            <select 
                                className="w-full border p-2 rounded-lg bg-white outline-none focus:ring-2 focus:ring-lex-gold/20"
                                value={formData.type}
                                onChange={e => setFormData({...formData, type: e.target.value as any})}
                            >
                                <option value="Persona Física">Persona Física</option>
                                <option value="Empresa">Empresa</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">RNC/Identificación</label>
                            <input 
                                className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                                value={formData.identification || ''} 
                                onChange={e => setFormData({...formData, identification: e.target.value})} 
                                placeholder="***-*****-*" 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Nombre Completo / Razón Social</label>
                        <input 
                            required 
                            className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                            value={formData.name || ''} 
                            onChange={e => setFormData({...formData, name: e.target.value})} 
                            placeholder="Ej: Juan Pérez" 
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Nacionalidad</label>
                            <input 
                                className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                                value={formData.nationality || ''} 
                                onChange={e => setFormData({...formData, nationality: e.target.value})} 
                                placeholder="Dominicano" 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Teléfono Principal</label>
                            <input 
                                required 
                                type="tel" 
                                className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                                value={formData.phone || ''} 
                                onChange={e => setFormData({...formData, phone: e.target.value})} 
                                placeholder="+1 (809) 000-0000"
                            />
                        </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Correos Electrónicos</h4>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium mb-1">Email Principal <span className="text-red-500">*</span></label>
                                <input 
                                    required 
                                    type="email" 
                                    className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                                    value={formData.email || ''} 
                                    onChange={e => setFormData({...formData, email: e.target.value})} 
                                    placeholder="principal@ejemplo.com" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Email Secundario (Opcional)</label>
                                <input 
                                    type="email" 
                                    className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                                    value={formData.secondaryEmail || ''} 
                                    onChange={e => setFormData({...formData, secondaryEmail: e.target.value})} 
                                    placeholder="alternativo@ejemplo.com" 
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Dirección</label>
                        <input 
                            className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-lex-gold/20" 
                            value={formData.address || ''} 
                            onChange={e => setFormData({...formData, address: e.target.value})} 
                            placeholder="Calle Principal #123, Ciudad" 
                        />
                    </div>
                    
                    <button type="submit" className="w-full bg-lex-900 text-white py-2 rounded-lg hover:bg-lex-800 transition-colors">Guardar</button>
                </form>
            </Modal>
        </div>
    );
};

export default ClientManager;
