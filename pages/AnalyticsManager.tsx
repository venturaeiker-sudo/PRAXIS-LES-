
import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as Icons from '../components/Icons';
import { toast } from 'react-toastify';

const AnalyticsManager: React.FC = () => {
    const { cases, invoices } = useApp();

    const totalIncome = invoices.reduce((acc, curr) => acc + curr.amount, 0);

    const revenueData = [
        { name: 'Ene', amount: 0 },
        { name: 'Feb', amount: 6500 },
        { name: 'Mar', amount: 13000 },
        { name: 'Abr', amount: 19500 },
        { name: 'May', amount: 26000 },
        { name: 'Jun', amount: 32000 }, 
    ];

    const handleExportPDF = () => {
        // Trigger browser print dialog which is the most robust client-side PDF generation method without heavy libs
        window.print();
        toast.info("Generando vista de impresión...");
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn print:p-0">
             <div className="flex justify-between items-center mb-8 print:hidden">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Analytics y Reportes</h2>
                    <p className="text-slate-500">Análisis detallado del desempeño de tu despacho</p>
                </div>
                <button 
                    onClick={handleExportPDF}
                    className="flex items-center bg-white border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                    <Icons.FileText className="w-4 h-4 mr-2" /> Exportar PDF
                </button>
            </div>

            {/* Printable Header */}
            <div className="hidden print:block mb-8">
                <h1 className="text-2xl font-bold">Informe Financiero - Praxis Lex</h1>
                <p className="text-sm text-slate-500">Generado el {new Date().toLocaleDateString()}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:border-slate-900">
                    <p className="text-sm text-slate-500 mb-1">Ingresos Totales</p>
                    <h3 className="text-2xl font-bold text-slate-900">RD$ {totalIncome.toLocaleString()}</h3>
                    <p className="text-xs text-green-600 mt-2 flex items-center print:hidden">
                        <Icons.ChevronRight className="w-3 h-3 rotate-[-90deg] mr-1" /> +12% vs mes anterior
                    </p>
                </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:border-slate-900">
                    <p className="text-sm text-slate-500 mb-1">Gastos Totales</p>
                    <h3 className="text-2xl font-bold text-slate-900">RD$ 0.00</h3>
                </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:border-slate-900">
                    <p className="text-sm text-slate-500 mb-1">Casos Activos</p>
                    <h3 className="text-2xl font-bold text-slate-900">{cases.length}</h3>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 print:border-slate-900">
                    <p className="text-sm text-slate-500 mb-1">Tasa de Éxito</p>
                    <h3 className="text-2xl font-bold text-slate-900">95%</h3>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96 print:border-slate-900 print:h-[500px] flex flex-col">
                <h3 className="font-bold text-lg mb-6">Ingresos vs Gastos</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="amount" fill="#0f172a" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <style>{`
                @media print {
                    @page { size: landscape; margin: 20mm; }
                    body * { visibility: hidden; }
                    .animate-fadeIn, .animate-fadeIn * { visibility: visible; }
                    .animate-fadeIn { position: absolute; left: 0; top: 0; width: 100%; }
                    .print\\:hidden { display: none !important; }
                    .print\\:block { display: block !important; }
                    .print\\:border-slate-900 { border-color: #0f172a !important; }
                    .print\\:h-\\[500px\\] { height: 500px !important; }
                }
            `}</style>
        </div>
    );
};

export default AnalyticsManager;
