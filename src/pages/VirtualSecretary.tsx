import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { toast } from 'react-toastify';
import * as Icons from 'lucide-react';
import { clsx } from 'clsx';

// Placeholder Types for this module
interface NotificationRule {
    id: string;
    event_type: string;
    description: string;
    channels: ('email' | 'whatsapp')[];
    enabled: boolean;
}

const VirtualSecretary = () => {
    const { currentUser } = useApp();
    const [activeTab, setActiveTab] = useState<'rules' | 'history' | 'templates'>('rules');

    // MOCK DATA for "Secretaria Virtual"
    const [rules, setRules] = useState<NotificationRule[]>([
        { id: '1', event_type: 'hearing.scheduled', description: 'Notificar cliente cuando se agenda audiencia', channels: ['email', 'whatsapp'], enabled: true },
        { id: '2', event_type: 'hearing.reminder', description: 'Recordatorio cliente 24h antes de audiencia', channels: ['whatsapp'], enabled: true },
        { id: '3', event_type: 'task.overdue', description: 'Alerta staff tarea vencida', channels: ['email'], enabled: true },
        { id: '4', event_type: 'case.updated', description: 'Resumen semanal de casos al socio', channels: ['email'], enabled: false },
    ]);

    const toggleRule = (id: string) => {
        setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
        toast.success(`Regla ${id} actualizada`);
    };

    return (
        <div className="p-8 max-w-7xl mx-auto font-sans text-slate-900">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold font-serif text-slate-900 flex items-center gap-3">
                        <Icons.Bot className="w-8 h-8 text-lex-gold" />
                        Secretaria Virtual IA
                    </h1>
                    <p className="text-slate-500 mt-2">
                        Automatiza la comunicación con clientes y equipo. Avisos de audiencias, tareas y riesgos.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button className="bg-slate-900 text-white px-4 py-2 rounded font-medium text-sm flex items-center gap-2 hover:bg-slate-800">
                        <Icons.Settings className="w-4 h-4" /> Configuración Global
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 mb-6">
                <button
                    onClick={() => setActiveTab('rules')}
                    className={clsx("px-6 py-3 font-medium text-sm border-b-2 transition-colors", activeTab === 'rules' ? 'border-lex-gold text-lex-900' : 'border-transparent text-slate-500 hover:text-slate-700')}
                >
                    Reglas de Notificación
                </button>
                <button
                    onClick={() => setActiveTab('templates')}
                    className={clsx("px-6 py-3 font-medium text-sm border-b-2 transition-colors", activeTab === 'templates' ? 'border-lex-gold text-lex-900' : 'border-transparent text-slate-500 hover:text-slate-700')}
                >
                    Plantillas IA
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={clsx("px-6 py-3 font-medium text-sm border-b-2 transition-colors", activeTab === 'history' ? 'border-lex-gold text-lex-900' : 'border-transparent text-slate-500 hover:text-slate-700')}
                >
                    Historial de Envíos
                </button>
            </div>

            {activeTab === 'rules' && (
                <div className="space-y-4">
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded-r">
                        <div className="flex">
                            <Icons.Info className="h-5 w-5 text-blue-400 mr-3" />
                            <div>
                                <h3 className="text-sm font-medium text-blue-800">Motor de Reglas IA</h3>
                                <p className="text-sm text-blue-700 mt-1">
                                    La Secretaria Virtual escucha eventos del sistema (ej: audiencia creada) y decide a quién notificar según estas reglas.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Evento</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Acción / Descripción</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Canales</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {rules.map((rule) => (
                                    <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-mono font-bold">
                                                {rule.event_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-900">
                                            {rule.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                {rule.channels.map(c => (
                                                    <span key={c} className={clsx("flex items-center gap-1 text-xs px-2 py-1 rounded border",
                                                        c === 'whatsapp' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                                                    )}>
                                                        {c === 'whatsapp' ? <Icons.MessageCircle className="w-3 h-3" /> : <Icons.Mail className="w-3 h-3" />}
                                                        {c === 'whatsapp' ? 'WhatsApp' : 'Email'}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                            <Switch checked={rule.enabled} onChange={() => toggleRule(rule.id)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="bg-slate-50 px-6 py-4 border-t flex justify-center">
                            <button className="text-sm font-medium text-lex-600 hover:text-lex-800 flex items-center gap-2">
                                <Icons.Plus className="w-4 h-4" /> Agregar Nueva Regla
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'templates' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                            <Icons.Mail className="w-4 h-4 text-blue-500" /> Plantilla Email: Audiencia Agendada
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Asunto</label>
                                <input disabled value="📅 Nueva Audiencia: {{case_name}}" className="w-full mt-1 p-2 bg-slate-50 border rounded text-sm" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Cuerpo</label>
                                <textarea disabled rows={6} className="w-full mt-1 p-2 bg-slate-50 border rounded text-sm font-mono"
                                    value={`Estimado/a {{client_name}},
                                    
Le confirmamos que se ha agendado una audiencia para su caso {{case_name}}.

Fecha: {{hearing_date}}
Hora: {{hearing_time}}
Lugar: {{location}}

Requisitos: {{requirements}}

La Secretaria Virtual le recordará 24 horas antes.`}
                                />
                            </div>
                            <div className="flex justify-between items-center bg-yellow-50 p-3 rounded text-xs text-yellow-800">
                                <div className="flex gap-2">
                                    <Icons.Sparkles className="w-4 h-4" />
                                    <span>Sugerencia IA: "Hacer tono más empático"</span>
                                </div>
                                <button className="font-bold hover:underline">Aplicar</button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                            <Icons.MessageCircle className="w-4 h-4 text-green-500" /> Plantilla WhatsApp: Recordatorio
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Mensaje</label>
                                <textarea disabled rows={4} className="w-full mt-1 p-2 bg-slate-50 border rounded text-sm font-mono"
                                    value={`Hola {{client_first_name}}, recordatorio de tu audiencia mañana a las {{hearing_time}} en {{location}}. No olvides llevar tu Cédula. 
- Praxis Legal`}
                                />
                            </div>
                            <p className="text-xs text-slate-400">
                                Nota: WhatsApp requiere plantillas pre-aprobadas para iniciar conversación.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="text-center py-20 bg-white border rounded-xl border-dashed">
                    <Icons.History className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900">Historial de Envíos</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-2">
                        Aquí verás todas las comunicaciones enviadas por la IA, con estado de entrega y lectura.
                    </p>
                </div>
            )}

        </div>
    );
}

// Internal Switch Component
const Switch: React.FC<{ checked: boolean, onChange: (checked: boolean) => void }> = ({ checked, onChange }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
            checked ? 'bg-green-500' : 'bg-slate-200',
            'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none'
        )}
    >
        <span
            aria-hidden="true"
            className={clsx(
                checked ? 'translate-x-5' : 'translate-x-0',
                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out'
            )}
        />
    </button>
);

export default VirtualSecretary;
