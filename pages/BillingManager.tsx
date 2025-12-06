
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Invoice, PlanTier } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

const BillingManager: React.FC = () => {
    const { invoices, addInvoice, updateInvoiceStatus, currentSubscription, upgradePlan, aiCredits } = useApp();
    const [activeTab, setActiveTab] = useState<'Subscription' | 'Invoices' | 'PaymentMethods'>('Subscription');

    const plans = [
        { id: 'free', name: 'Plan Gratuito', price: 0, tier: PlanTier.FREE, features: ['1 Usuario', '5 Casos Activos', '30 Créditos IA/mes'], recommended: false },
        { id: 'pro', name: 'Plan Profesional', price: 49, tier: PlanTier.PRO, features: ['1 Usuario', 'Casos Ilimitados', '500 Créditos IA/mes', 'Jurisprudencia Full'], recommended: true },
        { id: 'firm', name: 'Plan Firma', price: 199, tier: PlanTier.FIRM, features: ['5 Usuarios', 'Portal Cliente White-label', 'IA Ilimitada', 'API Access'], recommended: false }
    ];

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Suscripción y Facturación</h2>
                    <p className="text-slate-500">Gestiona tu plan de Praxis Lex y tus métodos de pago</p>
                </div>
            </div>

            <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit mb-6">
                <button onClick={() => setActiveTab('Subscription')} className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'Subscription' ? 'bg-white text-lex-900 shadow-sm font-bold' : 'text-slate-500'}`}>Mi Plan</button>
                <button onClick={() => setActiveTab('Invoices')} className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'Invoices' ? 'bg-white text-lex-900 shadow-sm font-bold' : 'text-slate-500'}`}>Historial de Pagos</button>
            </div>

            {activeTab === 'Subscription' && (
                <div className="space-y-8">
                    {/* Current Usage */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-lg mb-4">Uso de Créditos IA</h3>
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <div className="flex justify-between text-sm mb-1">
                                    <span>{aiCredits.used} usados</span>
                                    <span className="text-slate-500">{aiCredits.total} totales</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5">
                                    <div className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2.5 rounded-full" style={{ width: `${(aiCredits.used / aiCredits.total) * 100}%` }}></div>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-xs text-slate-500 block">Renovación</span>
                                <span className="font-mono text-sm">{aiCredits.resetDate}</span>
                            </div>
                        </div>
                    </div>

                    {/* Pricing Table */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {plans.map(plan => {
                            const isCurrent = currentSubscription?.planId === plan.id || (plan.id === 'free' && !currentSubscription);
                            return (
                                <div key={plan.id} className={`relative bg-white p-6 rounded-2xl shadow-sm border-2 flex flex-col ${isCurrent ? 'border-lex-900' : 'border-slate-100'} ${plan.recommended ? 'ring-2 ring-lex-gold ring-offset-2' : ''}`}>
                                    {plan.recommended && <span className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-lex-gold text-white text-xs font-bold px-3 py-1 rounded-full">Recomendado</span>}
                                    <h4 className="text-lg font-bold text-slate-900">{plan.name}</h4>
                                    <div className="my-4">
                                        <span className="text-4xl font-bold text-slate-900">${plan.price}</span>
                                        <span className="text-slate-500">/mes</span>
                                    </div>
                                    <ul className="space-y-3 mb-8 flex-1">
                                        {plan.features.map((f, i) => (
                                            <li key={i} className="flex items-center text-sm text-slate-600">
                                                <Icons.CheckCircle2 className="w-4 h-4 text-green-500 mr-2" /> {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <button 
                                        onClick={() => upgradePlan(plan.id)}
                                        disabled={isCurrent}
                                        className={`w-full py-2 rounded-xl font-bold transition-colors ${isCurrent ? 'bg-slate-100 text-slate-400 cursor-default' : 'bg-lex-900 text-white hover:bg-lex-800'}`}
                                    >
                                        {isCurrent ? 'Plan Actual' : 'Seleccionar'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {activeTab === 'Invoices' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
                            <tr>
                                <th className="p-4">Fecha</th>
                                <th className="p-4">Concepto</th>
                                <th className="p-4">Monto</th>
                                <th className="p-4">Estado</th>
                                <th className="p-4 text-right">Descargar</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="hover:bg-slate-50">
                                <td className="p-4 text-sm">2025-10-01</td>
                                <td className="p-4 font-medium">Suscripción Pro (Mensual)</td>
                                <td className="p-4">$49.00</td>
                                <td className="p-4"><span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">Pagado</span></td>
                                <td className="p-4 text-right"><button className="text-slate-400 hover:text-lex-900"><Icons.Download className="w-4 h-4" /></button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BillingManager;
