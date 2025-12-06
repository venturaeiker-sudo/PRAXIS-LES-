
import React from 'react';
import { useApp } from '../context/AppContext';
import * as Icons from '../components/Icons';

const ModelManager: React.FC = () => {
    const { legalModels } = useApp();

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Modelos Jurídicos</h2>
                    <p className="text-slate-500">Administra tus plantillas de documentos legales</p>
                </div>
                 <button className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800">
                    <Icons.Plus className="w-4 h-4 mr-2" /> Registrar Modelo
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {legalModels.map(model => (
                    <div key={model.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-lex-gold/50 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-slate-100 rounded-lg">
                                <Icons.FileText className="w-6 h-6 text-lex-gold" />
                            </div>
                            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded uppercase">{model.matter}</span>
                        </div>
                        <h3 className="font-bold text-lg mb-2">{model.title}</h3>
                        <p className="text-xs text-slate-500 font-mono mb-4">ID: {model.id}</p>
                        
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                            <span className="text-xs text-slate-500">{model.fields.length} campos definidos</span>
                            <button className="text-sm font-medium text-lex-900 hover:underline">Descargar .docx</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ModelManager;
