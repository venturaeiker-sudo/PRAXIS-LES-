import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { AppModule } from '@/types';
import * as Icons from 'lucide-react';
import { toast } from 'react-toastify';

const AppCenter: React.FC = () => {
    const { availableModules, installedModuleIds, toggleModule } = useApp();
    const [confirmingModule, setConfirmingModule] = useState<AppModule | null>(null);

    const handleToggleClick = (module: AppModule) => {
        if (installedModuleIds.includes(module.key)) {
            // Uninstall immediately
            toggleModule(module.key);
            toast.info(`Módulo ${module.name} desactivado.`);
        } else {
            // Request confirmation before installing
            setConfirmingModule(module);
        }
    };

    const handleConfirmActivation = () => {
        if (!confirmingModule) return;

        toggleModule(confirmingModule.key);
        toast.success(`Módulo ${confirmingModule.name} activado exitosamente.`);
        setConfirmingModule(null);
    };

    const isInstalled = (key: string) => installedModuleIds.includes(key);

    return (
        <div className="p-8 max-w-7xl mx-auto relative">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 font-serif">App Center</h1>
                <p className="text-slate-600 mt-2">Personaliza Praxis Lex con módulos adicionales según tus necesidades.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableModules.map((module) => {
                    const Icon = (Icons as any)[module.icon] || Icons.Box;
                    const installed = isInstalled(module.key);

                    return (
                        <div key={module.id} className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col transition-all hover:shadow-md ${installed ? 'ring-2 ring-lex-gold ring-opacity-50' : ''}`}>
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-3 rounded-lg ${installed ? 'bg-lex-50 text-lex-900' : 'bg-slate-50 text-slate-500'}`}>
                                        <Icon className="w-8 h-8" />
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <div className="font-bold text-lg text-slate-800 flex items-baseline">
                                            ${module.price}
                                            <span className="text-xs text-slate-500 font-normal ml-1">/mes</span>
                                        </div>
                                        <div className="flex gap-1 mt-1">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${module.minRole === 'Free' ? 'bg-green-100 text-green-700' :
                                                module.minRole === 'Pro' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'
                                                }`}>
                                                {module.minRole}
                                            </span>
                                            {module.status === 'beta' && (
                                                <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded-full flex items-center">BETA</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-2">{module.name}</h3>
                                <p className="text-sm text-slate-500 leading-relaxed mb-4">{module.description}</p>

                                {module.importance && (
                                    <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-100 mt-auto">
                                        <p className="text-xs text-slate-700 font-medium flex gap-2 items-start">
                                            <Icons.Lightbulb className="w-4 h-4 flex-shrink-0 text-amber-500 mt-0.5" />
                                            <span className="leading-snug">{module.importance}</span>
                                        </p>
                                    </div>
                                )}
                            </div>
                            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{module.category}</span>
                                <button
                                    onClick={() => handleToggleClick(module)}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${installed
                                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                        : 'bg-lex-900 text-white hover:bg-lex-800 shadow-sm'
                                        }`}
                                >
                                    {installed ? 'Desactivar' : 'Activar'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Confirmation Modal */}
            {confirmingModule && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-lex-100 rounded-full shrink-0">
                                <Icons.CreditCard className="w-6 h-6 text-lex-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Confirmar Suscripción</h3>
                                <p className="text-slate-600 mt-2 text-sm leading-relaxed">
                                    Estás a punto de activar el módulo <span className="font-semibold text-slate-900">{confirmingModule.name}</span>.
                                </p>
                                <div className="mt-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm text-slate-600">Costo mensual:</span>
                                        <span className="text-lg font-bold text-slate-900">${confirmingModule.price} USD</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-2 border-t border-slate-200 pt-2">
                                        Este monto será agregado automáticamente a tu próxima factura y se cobrará de forma recurrente.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-8">
                            <button
                                onClick={() => setConfirmingModule(null)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleConfirmActivation}
                                className="px-4 py-2 text-sm font-bold text-white bg-lex-900 hover:bg-lex-800 rounded-lg shadow-sm transition-colors flex items-center gap-2"
                            >
                                <Icons.Check className="w-4 h-4" />
                                Confirmar y Pagar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppCenter;
