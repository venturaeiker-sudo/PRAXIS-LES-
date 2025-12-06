
import React from 'react';
import * as Icons from '../components/Icons';

const ClientMessages: React.FC = () => {
    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Mensajes de Clientes</h2>
                    <p className="text-slate-500">Comunicaciones desde el Portal del Cliente</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex h-[600px]">
                <div className="w-1/3 border-r border-slate-100 p-4">
                    <h3 className="font-bold text-sm text-slate-500 uppercase mb-4">Conversaciones</h3>
                    <div className="space-y-2">
                         <div className="p-3 bg-blue-50 rounded-lg cursor-pointer border border-blue-100">
                             <div className="flex justify-between items-start mb-1">
                                 <span className="font-bold text-slate-900">Cliente (CL)</span>
                                 <span className="text-xs text-slate-400">9m</span>
                             </div>
                             <p className="text-sm text-slate-600 truncate">necsito crear un nuevo chat con el clitne</p>
                         </div>
                    </div>
                </div>
                <div className="w-2/3 flex flex-col items-center justify-center p-8 bg-slate-50">
                    <Icons.MessageSquareText className="w-12 h-12 text-slate-300 mb-4" />
                    <p className="text-slate-500">Selecciona una conversación para ver los mensajes</p>
                </div>
            </div>
        </div>
    );
};

export default ClientMessages;
