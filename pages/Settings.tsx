
import React, { useState } from 'react';
import { LegalStyleLearner } from '../components/LegalStyleLearner';
import * as Icons from 'lucide-react';

const SettingsTabs = ['General', 'LegalStyle Learner', 'Integraciones', 'Notificaciones'] as const;
type Tab = typeof SettingsTabs[number];

export const Settings: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('General');

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fadeIn">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Configuración</h1>
                    <p className="text-slate-500 mt-1">Administra tus preferencias y el aprendizaje del sistema.</p>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-64 flex-shrink-0">
                    <nav className="space-y-1">
                        {SettingsTabs.map((tab) => {
                            const icons = {
                                'General': Icons.Settings,
                                'LegalStyle Learner': Icons.PenTool,
                                'Integraciones': Icons.Cable,
                                'Notificaciones': Icons.Bell
                            };
                            const Icon = icons[tab];

                            return (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === tab
                                            ? 'bg-lex-900 text-white shadow-md'
                                            : 'text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    <Icon className="w-4 h-4 mr-3" />
                                    {tab}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    {activeTab === 'LegalStyle Learner' ? (
                        <LegalStyleLearner />
                    ) : activeTab === 'General' ? (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">Preferencias Generales</h2>
                            <p className="text-slate-500 text-sm">Configuraciones generales del sistema (idioma, tema, etc.)</p>
                            {/* Placeholder for General Settings */}
                            <div className="mt-4 p-4 bg-yellow-50 text-yellow-800 rounded-lg text-sm">
                                Módulo en construcción.
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-center h-64">
                            <div className="text-center text-slate-400">
                                <Icons.Construction className="w-12 h-12 mx-auto mb-2" />
                                <p>Este módulo estará disponible pronto.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
