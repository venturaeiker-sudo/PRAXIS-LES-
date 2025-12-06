
import React from 'react';
import { useApp } from '../context/AppContext';
import * as Icons from '../components/Icons';

const GeneratedActsManager: React.FC = () => {
    const { generatedActs } = useApp();

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Actos Generados</h2>
                    <p className="text-slate-500">Gestión de todos los actos jurídicos generados</p>
                </div>
                 <div className="flex gap-4">
                    <div className="text-center">
                        <p className="text-2xl font-bold text-slate-900">{generatedActs.length}</p>
                        <p className="text-xs text-slate-500">Total Actos</p>
                    </div>
                 </div>
            </div>

             <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="p-4">Número</th>
                            <th className="p-4">Título</th>
                            <th className="p-4">Tipo</th>
                            <th className="p-4">Materia</th>
                            <th className="p-4">Fecha</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {generatedActs.map(act => (
                            <tr key={act.id} className="hover:bg-slate-50">
                                <td className="p-4 font-mono text-sm text-slate-500">{act.number}</td>
                                <td className="p-4 font-medium">{act.title}</td>
                                <td className="p-4 text-sm">{act.type}</td>
                                <td className="p-4 text-sm">{act.matter}</td>
                                <td className="p-4 text-sm text-slate-500">{act.date}</td>
                                <td className="p-4">
                                     <span className={`text-xs px-2 py-1 rounded-full ${act.status === 'Firmado' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {act.status}
                                     </span>
                                </td>
                                <td className="p-4 text-right">
                                    <button className="text-slate-400 hover:text-lex-900 p-1">
                                        <Icons.FileText className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
        </div>
    );
};

export default GeneratedActsManager;
