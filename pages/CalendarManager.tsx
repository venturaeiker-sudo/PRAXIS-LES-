

import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Event, View } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

interface CalendarManagerProps {
    onNavigate?: (view: View) => void;
}

const CalendarManager: React.FC<CalendarManagerProps> = ({ onNavigate }) => {
    const { events, cases, addEvent, deleteEvent, setNavToCaseId } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<Event>>({});

    // Virtual Room / External Link State
    const [isVirtualModalOpen, setIsVirtualModalOpen] = useState(false);

    // Event Detail State
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    // Sync States
    const [icsUrl, setIcsUrl] = useState('https://portal.scj.gob.do/audiencias.ics');
    const [isGoogleSynced, setIsGoogleSynced] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    
    // File Upload Ref
    const fileInputRef = useRef<HTMLInputElement>(null);

    const upcomingEvents = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newEvent: Event = {
            id: Date.now().toString(),
            title: formData.title || 'Evento sin título',
            date: formData.date || new Date().toISOString(),
            type: formData.type || 'Meeting',
            caseId: formData.caseId,
            description: formData.description,
            virtualLink: formData.virtualLink
        };
        addEvent(newEvent);
        toast.success("Evento agendado correctamente");
        setIsModalOpen(false);
    };

    const handleEventClick = (event: Event) => {
        setSelectedEvent(event);
        setIsDetailModalOpen(true);
    };

    // --- NAVIGATION LOGIC ---
    const navigateToCaseId = (caseId: string) => {
        if (!onNavigate) {
            toast.error("Navegación no disponible en este contexto.");
            return;
        }
        setNavToCaseId(caseId);
        onNavigate(View.CASES);
        setIsDetailModalOpen(false);
        setIsVirtualModalOpen(false);
    };

    // --- GOOGLE CALENDAR SYNC LOGIC ---
    const handleGoogleSync = () => {
        if (isGoogleSynced) {
            if(window.confirm("¿Desconectar Google Calendar? Se eliminarán los eventos sincronizados.")) {
                setIsGoogleSynced(false);
                toast.info("Cuenta de Google desconectada.");
            }
            return;
        }

        setIsSyncing(true);
        // Simulate Auth Flow
        setTimeout(() => {
            setIsGoogleSynced(true);
            setIsSyncing(false);
            
            // Add Mock Google Events
            addEvent({
                id: `g-${Date.now()}`,
                title: 'Reunión con Cliente (Google Meet)',
                date: new Date(Date.now() + 86400000).toISOString(),
                type: 'Meeting',
                description: 'Sincronizado desde Google Calendar'
            });
            addEvent({
                id: `g-${Date.now()+1}`,
                title: 'Recordatorio Fiscal (Google)',
                date: new Date(Date.now() + 172800000).toISOString(),
                type: 'Deadline',
                description: 'Sincronizado desde Google Calendar'
            });
            
            toast.success("Google Calendar conectado. 2 eventos importados.");
        }, 2000);
    };

    // --- ICS FILE IMPORT LOGIC ---
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            
            // Simple Parsing Logic (Mocking extraction)
            console.log("Parsing ICS content...", content.substring(0, 50));
            
            // Simulating successful parse
            addEvent({
                id: `ics-${Date.now()}`,
                title: 'Audiencia Importada (ICS)',
                date: new Date(Date.now() + 250000000).toISOString(),
                type: 'Hearing',
                description: `Importado del archivo: ${file.name}`
            });

            toast.success(`Archivo ${file.name} procesado. Eventos añadidos.`);
        };
        reader.readAsText(file);
    };

    // --- ICS URL SUBSCRIPTION LOGIC ---
    const handleUrlSubscribe = () => {
        if (!icsUrl) {
            toast.error("Ingrese una URL válida");
            return;
        }
        
        toast.info("Conectando con servidor remoto...");
        setTimeout(() => {
             addEvent({
                id: `sub-${Date.now()}`,
                title: 'Rol de Audiencias SCJ (Suscripción)',
                date: new Date(Date.now() + 400000000).toISOString(),
                type: 'Hearing',
                description: `Suscripción activa: ${icsUrl}`
            });
            toast.success("Suscripción exitosa. Calendario actualizado.");
        }, 1500);
    };

    // --- PODER JUDICIAL LINK LOGIC ---
    const handleOpenVirtualOffice = () => {
        setIsVirtualModalOpen(true);
    };

    // This handles the generic navigation from the Virtual Room Modal (when no specific case is linked there but user wants to go to Case Manager)
    const navigateToCaseManager = () => {
        setIsVirtualModalOpen(false);
        if (onNavigate) {
             onNavigate(View.CASES);
             toast.info("Redirigiendo a la gestión de expedientes...");
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Agenda Procesal</h2>
                    <p className="text-slate-500">Audiencias, plazos y reuniones</p>
                </div>
                <button onClick={() => { setFormData({}); setIsModalOpen(true); }} className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800 shadow-md transition-all">
                    <Icons.Plus className="w-4 h-4 mr-2" />
                    Agendar Evento
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Timeline List */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="font-semibold text-slate-700 mb-4 flex items-center">
                        <Icons.Clock className="w-5 h-5 mr-2 text-lex-gold" />
                        Próximos Vencimientos y Audiencias
                    </h3>
                    {upcomingEvents.length === 0 && (
                        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center">
                            <Icons.CalendarDays className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                            <p className="text-slate-500">No hay eventos próximos.</p>
                        </div>
                    )}
                    {upcomingEvents.map(event => (
                        <div 
                            key={event.id} 
                            onClick={() => handleEventClick(event)}
                            className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-start group relative hover:border-lex-gold/50 hover:shadow-md transition-all cursor-pointer"
                        >
                            <div className="mr-4 flex flex-col items-center justify-center bg-slate-50 rounded-lg p-3 min-w-[70px] border border-slate-100">
                                <span className="text-xs text-slate-500 uppercase font-bold">{new Date(event.date).toLocaleDateString('es-ES', { month: 'short' })}</span>
                                <span className="text-2xl font-bold text-slate-900">{new Date(event.date).getDate()}</span>
                                <span className="text-xs text-slate-400">{new Date(event.date).toLocaleDateString('es-ES', { weekday: 'short' })}</span>
                            </div>
                            <div className="flex-1 py-1">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-slate-900 text-lg group-hover:text-lex-900 transition-colors">{event.title}</h4>
                                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                                        event.type === 'Hearing' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                                        event.type === 'Deadline' ? 'bg-red-50 text-red-700 border-red-100' :
                                        'bg-blue-50 text-blue-700 border-blue-100'
                                    }`}>{event.type === 'Hearing' ? 'Audiencia' : event.type === 'Deadline' ? 'Plazo Fatal' : 'Reunión'}</span>
                                </div>
                                <div className="flex items-center text-sm text-slate-500 mt-1 mb-2">
                                    <Icons.Clock className="w-3 h-3 mr-1" />
                                    {new Date(event.date).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'})}
                                </div>
                                
                                {event.caseId && (
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 flex items-center">
                                            <Icons.Briefcase className="w-3 h-3 mr-1" />
                                            {cases.find(c => c.id === event.caseId)?.title || 'Caso vinculado'}
                                        </span>
                                    </div>
                                )}
                                
                                {/* Description or Virtual Link */}
                                {(event.description || event.virtualLink) && (
                                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-3">
                                        {event.description && <p className="text-xs text-slate-400 italic truncate max-w-[200px]">{event.description}</p>}
                                        {event.virtualLink && (
                                            <a 
                                                href={event.virtualLink} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="ml-auto inline-flex items-center text-xs bg-purple-100 text-purple-700 px-3 py-1.5 rounded-md hover:bg-purple-200 transition-colors font-bold z-10 relative"
                                            >
                                                <Icons.Video className="w-3 h-3 mr-1" /> Unirse a Sala
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); deleteEvent(event.id); }} 
                                className="opacity-0 group-hover:opacity-100 ml-2 text-slate-300 hover:text-red-500 transition-all absolute top-2 right-2 p-2 hover:bg-red-50 rounded-full z-10"
                            >
                                <Icons.X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Sidebar Tools */}
                <div className="space-y-6">
                    {/* Official Virtual Room Access */}
                    <div className="bg-gradient-to-br from-lex-900 to-slate-900 p-6 rounded-xl shadow-lg text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-lex-gold opacity-10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:opacity-20 transition-opacity"></div>
                        <h3 className="font-bold text-lg mb-2 flex items-center relative z-10">
                            <Icons.Gavel className="w-5 h-5 mr-2 text-lex-gold" />
                            Poder Judicial
                        </h3>
                        <p className="text-sm text-slate-300 mb-6 relative z-10">Acceso a Oficina Virtual y Salas de Audiencia del Poder Judicial.</p>
                        <button 
                            onClick={handleOpenVirtualOffice}
                            className="w-full text-center bg-white text-lex-900 font-bold py-2.5 rounded-lg hover:bg-slate-100 transition-colors shadow-md relative z-10 flex items-center justify-center"
                        >
                            <Icons.ExternalLink className="w-4 h-4 mr-2" />
                            Acceder a Sala Virtual
                        </button>
                    </div>

                    {/* Google Sync */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-slate-700 flex items-center">
                                <Icons.RotateCw className={`w-5 h-5 mr-2 text-lex-gold ${isSyncing ? 'animate-spin' : ''}`} /> 
                                Sincronización
                            </h3>
                            {isGoogleSynced && <span className="flex h-2 w-2 rounded-full bg-green-500"></span>}
                        </div>
                        
                        <div className={`p-4 rounded-lg border transition-all ${isGoogleSynced ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-bold text-slate-800 text-sm">Google Calendar</span>
                                {isGoogleSynced ? (
                                    <span className="text-[10px] font-bold text-green-700 bg-white px-2 py-0.5 rounded border border-green-200 uppercase">Activo</span>
                                ) : (
                                    <span className="text-[10px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded uppercase">Inactivo</span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mb-4">
                                {isGoogleSynced 
                                    ? "Sincronización bidireccional activa. Eventos actualizados en tiempo real." 
                                    : "Conecte su cuenta para sincronizar audiencias automáticamente."}
                            </p>
                            <button 
                                onClick={handleGoogleSync}
                                disabled={isSyncing}
                                className={`w-full flex items-center justify-center text-sm py-2 rounded transition-colors font-medium border ${
                                    isGoogleSynced 
                                    ? 'bg-white border-red-200 text-red-600 hover:bg-red-50' 
                                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                {isSyncing ? "Conectando..." : isGoogleSynced ? "Desconectar Cuenta" : "Conectar Google"}
                            </button>
                        </div>
                    </div>

                    {/* ICS Import/Export */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h3 className="font-semibold text-slate-700 mb-4 flex items-center">
                            <Icons.Download className="w-5 h-5 mr-2 text-lex-gold" /> 
                            Importar Calendario
                        </h3>
                        
                        {/* File Upload */}
                        <div 
                            className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 hover:border-lex-gold transition-all cursor-pointer mb-6 group"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Icons.UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2 group-hover:text-lex-gold transition-colors" />
                            <p className="text-sm text-slate-600 font-medium">Subir archivo .ICS</p>
                            <p className="text-xs text-slate-400 mt-1">Click para explorar archivos</p>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept=".ics" 
                                onChange={handleFileUpload}
                            />
                        </div>

                        {/* URL Subscription */}
                        <div>
                            <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Suscripción Remota (Solo lectura)</p>
                            <div className="flex gap-2">
                                <input 
                                    value={icsUrl}
                                    onChange={(e) => setIcsUrl(e.target.value)}
                                    placeholder="https://..." 
                                    className="w-full text-xs p-2 border border-slate-300 rounded focus:ring-1 focus:ring-lex-gold outline-none" 
                                />
                                <button 
                                    onClick={handleUrlSubscribe}
                                    className="bg-lex-900 text-white px-3 py-1 rounded text-xs font-bold hover:bg-lex-800"
                                >
                                    Suscribir
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Event Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Evento">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Título</label>
                        <input required className="w-full border border-slate-300 p-2 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Ej: Audiencia Preliminar" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Fecha y Hora</label>
                            <input required type="datetime-local" className="w-full border border-slate-300 p-2 rounded-lg outline-none" onChange={e => setFormData({...formData, date: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Tipo</label>
                            <select className="w-full border border-slate-300 p-2 rounded-lg outline-none" onChange={e => setFormData({...formData, type: e.target.value as any})}>
                                <option value="Meeting">Reunión</option>
                                <option value="Hearing">Audiencia</option>
                                <option value="Deadline">Vencimiento</option>
                            </select>
                        </div>
                    </div>
                    <div>
                         <label className="block text-sm font-medium mb-1">Vincular a Caso</label>
                         <select className="w-full border border-slate-300 p-2 rounded-lg outline-none" onChange={e => setFormData({...formData, caseId: e.target.value})}>
                            <option value="">Sin vincular</option>
                            {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                         </select>
                    </div>
                    <div>
                         <label className="block text-sm font-medium mb-1">Link Sala Virtual (Opcional)</label>
                         <input 
                            className="w-full border border-slate-300 p-2 rounded-lg outline-none" 
                            placeholder="https://meet.google.com/..." 
                            value={formData.virtualLink || ''}
                            onChange={e => setFormData({...formData, virtualLink: e.target.value})} 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Descripción</label>
                        <textarea 
                            className="w-full border border-slate-300 p-2 rounded-lg outline-none h-20 resize-none" 
                            placeholder="Detalles adicionales..."
                            value={formData.description || ''}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                        />
                    </div>
                    <button type="submit" className="w-full bg-lex-900 text-white py-2 rounded-lg hover:bg-lex-800 font-bold transition-colors">Agendar</button>
                </form>
            </Modal>

            {/* Event Detail Modal */}
            <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title="Detalles del Evento">
                {selectedEvent && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-start">
                             <div>
                                <h3 className="text-xl font-bold text-slate-900">{selectedEvent.title}</h3>
                                <p className="text-slate-500 font-mono text-sm">ID: {selectedEvent.id}</p>
                             </div>
                             <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                selectedEvent.type === 'Hearing' ? 'bg-orange-100 text-orange-700' :
                                selectedEvent.type === 'Deadline' ? 'bg-red-100 text-red-700' :
                                'bg-blue-100 text-blue-700'
                            }`}>
                                {selectedEvent.type === 'Hearing' ? 'Audiencia' : selectedEvent.type === 'Deadline' ? 'Plazo Fatal' : 'Reunión'}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Fecha</label>
                                <div className="flex items-center text-slate-800">
                                    <Icons.CalendarDays className="w-4 h-4 mr-2" />
                                    {new Date(selectedEvent.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Hora</label>
                                <div className="flex items-center text-slate-800">
                                    <Icons.Clock className="w-4 h-4 mr-2" />
                                    {new Date(selectedEvent.date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>

                        {selectedEvent.caseId && (
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Caso Vinculado</label>
                                <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Icons.Briefcase className="w-4 h-4 text-slate-400 mr-2" />
                                        <span className="text-sm font-medium text-slate-700">
                                            {cases.find(c => c.id === selectedEvent.caseId)?.title || selectedEvent.caseId}
                                        </span>
                                    </div>
                                    <button 
                                        onClick={() => navigateToCaseId(selectedEvent.caseId!)}
                                        className="text-xs text-blue-600 hover:underline hover:text-blue-800 font-bold"
                                    >
                                        Ver Caso
                                    </button>
                                </div>
                            </div>
                        )}

                        {selectedEvent.description && (
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Descripción / Notas</label>
                                <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    {selectedEvent.description}
                                </p>
                            </div>
                        )}

                        <div className="flex gap-3 pt-4 border-t border-slate-100">
                            {selectedEvent.virtualLink && (
                                <a 
                                    href={selectedEvent.virtualLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 bg-lex-900 text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center hover:bg-lex-800 transition-colors"
                                >
                                    <Icons.Video className="w-4 h-4 mr-2" /> Unirse a Sala Virtual
                                </a>
                            )}
                            <button 
                                onClick={() => {
                                    if(window.confirm("¿Eliminar evento?")) {
                                        deleteEvent(selectedEvent.id);
                                        setIsDetailModalOpen(false);
                                        toast.info("Evento eliminado");
                                    }
                                }}
                                className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Poder Judicial Virtual Room Details Modal */}
            <Modal isOpen={isVirtualModalOpen} onClose={() => setIsVirtualModalOpen(false)} title="Acceso a Sala Virtual">
                <div className="space-y-6">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white rounded-lg shadow-sm border border-slate-100">
                                <Icons.Building className="w-8 h-8 text-lex-900" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 text-lg">Poder Judicial - Oficina Virtual</h4>
                                <p className="text-sm text-slate-600 mt-1">Acceda a sus audiencias, deposite documentos y consulte el estado de sus expedientes en tiempo real.</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <a 
                            href="https://serviciojudicial.gob.do/" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex flex-col items-center justify-center p-4 border border-lex-gold/30 bg-lex-gold/5 rounded-xl hover:bg-lex-gold/10 transition-colors text-center group"
                        >
                            <Icons.ExternalLink className="w-6 h-6 text-lex-gold mb-2 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-lex-900 text-sm">Abrir Portal Oficial</span>
                            <span className="text-xs text-slate-500 mt-1">serviciojudicial.gob.do</span>
                        </a>

                        <button 
                            onClick={navigateToCaseManager}
                            className="flex flex-col items-center justify-center p-4 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-colors text-center group"
                        >
                            <Icons.FileText className="w-6 h-6 text-slate-600 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="font-bold text-slate-900 text-sm">Ver Expediente</span>
                            <span className="text-xs text-slate-500 mt-1">Consultar Documentos Locales</span>
                        </button>
                    </div>

                    <div className="p-4 bg-blue-50 text-blue-800 text-xs rounded-lg flex items-start">
                        <Icons.Info className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" />
                        <p>Recuerde tener a mano su token de acceso y cédula para ingresar a la plataforma oficial del Poder Judicial.</p>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default CalendarManager;