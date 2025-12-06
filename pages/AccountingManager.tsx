
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FinancialEntry } from '../types';

const AccountingManager: React.FC = () => {
    const { financialEntries, clients, firmProfile, paymentMethods, addFinancialEntry } = useApp();
    const [activeTab, setActiveTab] = useState<'Dashboard' | 'General' | 'Clientes' | 'Configuración'>('Dashboard');
    const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
    const [newEntry, setNewEntry] = useState<Partial<FinancialEntry>>({ type: 'Income', date: new Date().toISOString().split('T')[0] });
    
    // State for Detail Modal
    const [detailType, setDetailType] = useState<'Income' | 'Expense' | 'All' | null>(null);

    // Calculations
    const totalIncome = financialEntries.filter(e => e.type === 'Income').reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpense = financialEntries.filter(e => e.type === 'Expense').reduce((acc, curr) => acc + curr.amount, 0);
    const netBalance = totalIncome - totalExpense;

    const dataByMonth = [
        { name: 'Ago', ing: 12000, gas: 8000 },
        { name: 'Sep', ing: 18000, gas: 12000 },
        { name: 'Oct', ing: 15000, gas: 25000 },
    ];

    const categoryData = financialEntries
        .filter(e => e.type === 'Expense')
        .reduce((acc, curr) => {
            const existing = acc.find(i => i.name === curr.category);
            if (existing) {
                existing.value += curr.amount;
            } else {
                acc.push({ name: curr.category, value: curr.amount });
            }
            return acc;
        }, [] as { name: string, value: number }[]);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    const handleAddEntry = (e: React.FormEvent) => {
        e.preventDefault();
        addFinancialEntry({
            id: Date.now().toString(),
            ...newEntry,
            amount: Number(newEntry.amount),
            status: 'Cleared',
            method: 'Transfer'
        } as FinancialEntry);
        toast.success("Registro agregado");
        setIsEntryModalOpen(false);
    };

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success("Perfil de firma actualizado");
    };

    // Helper for Detail Modal
    const getDetailEntries = () => {
        if (detailType === 'All') return financialEntries.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return financialEntries.filter(e => e.type === detailType).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    };

    const getDetailTitle = () => {
        switch(detailType) {
            case 'Income': return 'Detalle de Ingresos (Cobrado)';
            case 'Expense': return 'Detalle de Gastos Operativos';
            case 'All': return 'Movimientos del Balance Neto';
            default: return '';
        }
    };

    const renderDashboard = () => (
        <div className="space-y-6 animate-fadeIn">
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div 
                    onClick={() => setDetailType('Income')}
                    className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500 flex justify-between items-center cursor-pointer hover:shadow-md transition-all hover:scale-[1.02]"
                >
                    <div>
                        <p className="text-slate-500 text-sm">Total Cobrado</p>
                        <h3 className="text-2xl font-bold text-slate-900">RD$ {totalIncome.toLocaleString()}</h3>
                        <p className="text-xs text-slate-400 mt-1">Click para ver detalle</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-full"><Icons.ArrowRight className="w-6 h-6 text-green-600 rotate-[-45deg]" /></div>
                </div>
                <div 
                    onClick={() => setDetailType('Expense')}
                    className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500 flex justify-between items-center cursor-pointer hover:shadow-md transition-all hover:scale-[1.02]"
                >
                    <div>
                        <p className="text-slate-500 text-sm">Gastos Operativos</p>
                        <h3 className="text-2xl font-bold text-slate-900">RD$ {totalExpense.toLocaleString()}</h3>
                        <p className="text-xs text-slate-400 mt-1">Click para ver detalle</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-full"><Icons.ArrowRight className="w-6 h-6 text-red-600 rotate-[45deg]" /></div>
                </div>
                <div 
                    onClick={() => setDetailType('All')}
                    className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500 flex justify-between items-center cursor-pointer hover:shadow-md transition-all hover:scale-[1.02]"
                >
                    <div>
                        <p className="text-slate-500 text-sm">Balance Neto</p>
                        <h3 className={`text-2xl font-bold ${netBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                            RD$ {netBalance.toLocaleString()}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Click para ver detalle</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-full"><Icons.Wallet className="w-6 h-6 text-blue-600" /></div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80 flex flex-col">
                    <h3 className="font-bold text-lg mb-4">Flujo de Caja (Trimestral)</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dataByMonth}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="ing" name="Ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="gas" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80 flex flex-col">
                    <h3 className="font-bold text-lg mb-4">Desglose de Gastos</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                        {categoryData.map((entry, index) => (
                            <div key={index} className="flex items-center text-xs">
                                <div className="w-3 h-3 rounded-full mr-1" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                {entry.name}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderGeneralLedger = () => (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fadeIn">
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="p-4">Fecha</th>
                        <th className="p-4">Descripción</th>
                        <th className="p-4">Categoría</th>
                        <th className="p-4">Método</th>
                        <th className="p-4 text-right">Monto</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {financialEntries.map(entry => (
                        <tr key={entry.id} className="hover:bg-slate-50">
                            <td className="p-4 text-sm text-slate-500 font-mono">{entry.date}</td>
                            <td className="p-4">
                                <div className="font-medium">{entry.description}</div>
                                {entry.clientId && <div className="text-xs text-blue-600">Cliente: {clients.find(c => c.id === entry.clientId)?.name}</div>}
                            </td>
                            <td className="p-4"><span className="bg-slate-100 text-xs px-2 py-1 rounded">{entry.category}</span></td>
                            <td className="p-4 text-sm text-slate-500">{entry.method}</td>
                            <td className={`p-4 text-right font-bold ${entry.type === 'Income' ? 'text-green-600' : 'text-red-600'}`}>
                                {entry.type === 'Income' ? '+' : '-'} RD$ {entry.amount.toLocaleString()}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderClientAccounts = () => (
        <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {clients.map(client => {
                    const clientEntries = financialEntries.filter(e => e.clientId === client.id);
                    const balance = clientEntries.reduce((acc, curr) => acc + (curr.type === 'Income' ? curr.amount : -curr.amount), 0);
                    if (clientEntries.length === 0) return null;

                    return (
                        <div key={client.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                            <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                                <div>
                                    <h4 className="font-bold text-lg">{client.name}</h4>
                                    <p className="text-xs text-slate-500 font-mono">ID: {client.id}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-slate-500">Balance en Cuenta</p>
                                    <p className={`font-bold text-lg ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>RD$ {balance.toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                {clientEntries.slice(0, 3).map(entry => (
                                    <div key={entry.id} className="flex justify-between text-sm">
                                        <span className="text-slate-600">{entry.description}</span>
                                        <span className={entry.type === 'Income' ? 'text-green-600' : 'text-red-600'}>
                                            {entry.type === 'Income' ? '+' : '-'} {entry.amount.toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <button className="w-full mt-4 text-center text-sm text-lex-gold hover:underline">Ver Estado de Cuenta Completo</button>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
            <div className="lg:col-span-2 space-y-6">
                {/* Firm Profile */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center mb-6">
                        <div className="w-12 h-12 bg-lex-900 rounded-lg flex items-center justify-center text-white font-serif text-xl mr-4">V</div>
                        <div>
                            <h3 className="font-bold text-lg">Perfil de la Firma</h3>
                            <p className="text-sm text-slate-500">Identidad legal y fiscal</p>
                        </div>
                    </div>
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Razón Social / Nombre</label>
                                <input className="w-full border p-2 rounded" defaultValue={firmProfile.name} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">RNC / Identificación</label>
                                <input className="w-full border p-2 rounded bg-slate-50" defaultValue={firmProfile.rnc} readOnly />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Dirección Fiscal</label>
                            <input className="w-full border p-2 rounded" defaultValue={firmProfile.address} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Representante Legal</label>
                                <input className="w-full border p-2 rounded" defaultValue={firmProfile.representative} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Tipo Societario</label>
                                <select className="w-full border p-2 rounded" defaultValue={firmProfile.type}>
                                    <option>Sociedad SRL</option>
                                    <option>Persona Física</option>
                                    <option>Bufete Colectivo</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button className="bg-lex-900 text-white px-4 py-2 rounded hover:bg-lex-800 transition-colors">Guardar Cambios</button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="space-y-6">
                {/* Subscription */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-lg mb-4 flex items-center">
                        <Icons.CreditCard className="w-5 h-5 mr-2 text-lex-gold" />
                        Suscripción Praxis Lex
                    </h3>
                    <div className="bg-slate-50 p-4 rounded-lg mb-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-lex-900">Plan Profesional</span>
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Activo</span>
                        </div>
                        <p className="text-sm text-slate-600">Renovación: 01 Nov 2025</p>
                        <p className="font-bold text-lg mt-1">US$ 49.00 <span className="text-xs font-normal text-slate-500">/mes</span></p>
                    </div>
                    
                    <h4 className="font-semibold text-sm mb-3">Método de Pago</h4>
                    {paymentMethods.map(pm => (
                        <div key={pm.id} className="flex items-center justify-between border p-3 rounded mb-2">
                            <div className="flex items-center">
                                <div className="w-8 h-5 bg-slate-800 rounded mr-3"></div>
                                <div>
                                    <p className="text-sm font-bold">•••• {pm.last4}</p>
                                    <p className="text-xs text-slate-500">Expira: {pm.expiry}</p>
                                </div>
                            </div>
                            {pm.isDefault && <span className="text-xs text-slate-400">Predeterminado</span>}
                        </div>
                    ))}
                    <button className="w-full mt-2 text-sm text-blue-600 border border-blue-200 rounded py-2 hover:bg-blue-50">
                        Agregar Método de Pago
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Contabilidad Jurídica</h2>
                    <p className="text-slate-500">Sistema integral de finanzas corporativas y fideicomiso</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 shadow-sm">
                        <Icons.Download className="w-4 h-4 mr-2" />
                        Reporte
                    </button>
                    <button onClick={() => setIsEntryModalOpen(true)} className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800 shadow-sm">
                        <Icons.Plus className="w-4 h-4 mr-2" />
                        Nuevo Registro
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit mb-6 overflow-x-auto">
                {(['Dashboard', 'General', 'Clientes', 'Configuración'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                            activeTab === tab 
                                ? 'bg-white text-lex-900 shadow-sm font-bold' 
                                : 'text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        {tab === 'Configuración' ? 'Firma & Pagos' : tab}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-hide">
                {activeTab === 'Dashboard' && renderDashboard()}
                {activeTab === 'General' && renderGeneralLedger()}
                {activeTab === 'Clientes' && renderClientAccounts()}
                {activeTab === 'Configuración' && renderSettings()}
            </div>

            {/* Add Entry Modal */}
            <Modal isOpen={isEntryModalOpen} onClose={() => setIsEntryModalOpen(false)} title="Nuevo Movimiento Financiero">
                <form onSubmit={handleAddEntry} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Tipo</label>
                            <select 
                                className="w-full border p-2 rounded-lg"
                                value={newEntry.type}
                                onChange={e => setNewEntry({...newEntry, type: e.target.value as any})}
                            >
                                <option value="Income">Ingreso (+)</option>
                                <option value="Expense">Gasto (-)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Fecha</label>
                            <input type="date" className="w-full border p-2 rounded-lg" value={newEntry.date} onChange={e => setNewEntry({...newEntry, date: e.target.value})} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Descripción</label>
                        <input required className="w-full border p-2 rounded-lg" placeholder="Ej: Honorarios Caso X" value={newEntry.description || ''} onChange={e => setNewEntry({...newEntry, description: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Monto</label>
                            <input required type="number" className="w-full border p-2 rounded-lg" placeholder="0.00" value={newEntry.amount || ''} onChange={e => setNewEntry({...newEntry, amount: Number(e.target.value)})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Categoría</label>
                            <select className="w-full border p-2 rounded-lg" onChange={e => setNewEntry({...newEntry, category: e.target.value})}>
                                <option value="Honorarios">Honorarios</option>
                                <option value="Renta">Renta</option>
                                <option value="Provisión Gastos">Provisión Gastos (Cliente)</option>
                                <option value="Operativo">Operativo</option>
                                <option value="Software">Software</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Vincular a Cliente (Opcional)</label>
                        <select className="w-full border p-2 rounded-lg" onChange={e => setNewEntry({...newEntry, clientId: e.target.value})}>
                            <option value="">Ninguno (Gasto General)</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-lex-900 text-white py-2 rounded-lg">Registrar</button>
                </form>
            </Modal>

            {/* Drill Down Detail Modal */}
            <Modal isOpen={!!detailType} onClose={() => setDetailType(null)} title={getDetailTitle()}>
                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4">
                        <span className="text-sm font-medium text-slate-600">Total en esta vista:</span>
                        <span className={`font-bold text-lg ${detailType === 'Income' ? 'text-green-600' : detailType === 'Expense' ? 'text-red-600' : 'text-slate-900'}`}>
                            RD$ {getDetailEntries().reduce((acc, curr) => acc + (detailType === 'All' ? (curr.type === 'Income' ? curr.amount : -curr.amount) : curr.amount), 0).toLocaleString()}
                        </span>
                    </div>

                    <div className="overflow-y-auto max-h-[50vh]">
                        {getDetailEntries().length === 0 ? (
                            <p className="text-center text-slate-400 py-8">No hay registros para mostrar.</p>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500 sticky top-0">
                                    <tr>
                                        <th className="p-3">Fecha</th>
                                        <th className="p-3">Descripción</th>
                                        <th className="p-3 text-right">Monto</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {getDetailEntries().map(entry => (
                                        <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-3 font-mono text-xs text-slate-500">{entry.date}</td>
                                            <td className="p-3">
                                                <div className="font-medium text-slate-800">{entry.description}</div>
                                                <div className="text-xs text-slate-400 flex items-center gap-2">
                                                    <span className="bg-slate-100 px-1.5 rounded">{entry.category}</span>
                                                    {entry.clientId && <span>• {clients.find(c => c.id === entry.clientId)?.name}</span>}
                                                </div>
                                            </td>
                                            <td className={`p-3 text-right font-bold whitespace-nowrap ${entry.type === 'Income' ? 'text-green-600' : 'text-red-600'}`}>
                                                {entry.type === 'Income' ? '+' : '-'} {entry.amount.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                    
                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button onClick={() => setDetailType(null)} className="text-slate-500 hover:text-slate-800 text-sm font-medium">
                            Cerrar
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AccountingManager;
