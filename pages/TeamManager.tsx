
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { TeamMember } from '../types';
import { parseProfessionalData } from '../services/geminiService';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

interface UserReport {
    timeOnline: string;
    tasksCompleted: number;
    interactions: { action: string, date: string }[];
}

const TeamManager: React.FC = () => {
    const { team, addTeamMember, removeTeamMember } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [reportData, setReportData] = useState<UserReport | null>(null);
    
    // AI Import State
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [importText, setImportText] = useState('');
    const [isParsing, setIsParsing] = useState(false);

    // Tab State
    type TabType = 'Abogados' | 'Notarios' | 'Alguaciles' | 'Peritos' | 'Tasadores';
    const [activeTab, setActiveTab] = useState<TabType>('Abogados');

    // Extended Form State for Professionals
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        role: 'Abogado' as TeamMember['role'],
        identification: '', // Cedula
        exequatur: '', // Colegiatura
        address: ''
    });

    const getRoleFromTab = (tab: TabType): string => {
        return tab.slice(0, -1);
    };

    const filteredMembers = team.filter(member => {
        const targetRole = getRoleFromTab(activeTab);
        if (activeTab === 'Abogados') {
            return member.role === 'Abogado' || member.role === 'Partner' || member.role === 'Associate';
        }
        return member.role === targetRole;
    });

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        addTeamMember({
            id: Date.now().toString(),
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            status: 'Activo'
        });
        toast.success("Ficha de profesional guardada correctamente");
        setIsModalOpen(false);
        setFormData({ name: '', email: '', phone: '', role: 'Abogado', identification: '', exequatur: '', address: '' });
    };

    const handleDelete = (id: string) => {
        if (window.confirm("¿Confirma eliminar a este profesional?")) {
            removeTeamMember(id);
            toast.info("Profesional eliminado");
        }
    };

    const handleViewReport = (member: TeamMember) => {
        setSelectedMember(member);
        setReportData({
            timeOnline: `${Math.floor(Math.random() * 40) + 10}h 30m`,
            tasksCompleted: Math.floor(Math.random() * 100) + 20,
            interactions: [
                { action: 'Inicio de Sesión', date: 'Hoy, 08:30 AM' },
                { action: 'Edición Caso #2025-001', date: 'Hoy, 09:15 AM' },
                { action: 'Descarga Documento', date: 'Ayer, 14:00 PM' },
                { action: 'Consulta Jurisprudencia', date: 'Ayer, 16:45 PM' },
            ]
        });
        setIsReportOpen(true);
    };

    const openNewProfessionalModal = () => {
        const targetRole = getRoleFromTab(activeTab) as any;
        setFormData(prev => ({ ...prev, role: targetRole }));
        setIsModalOpen(true);
    };

    const handleAiImport = async () => {
        if (!importText.trim()) return;
        setIsParsing(true);
        try {
            const result = await parseProfessionalData(importText);
            if (result && result.profesional) {
                const p = result.profesional;
                setFormData({
                    name: p.datos_personales.nombre_completo || '',
                    email: p.datos_contacto.email_principal || '',
                    phone: p.datos_contacto.telefono_movil || '',
                    role: p.datos_profesionales_generales.rol_principal || 'Abogado',
                    identification: p.datos_personales.numero_documento_identidad || '',
                    exequatur: p.datos_profesionales_generales.numero_colegiatura || '',
                    address: p.datos_contacto.direccion_oficina?.linea_1 || ''
                });
                toast.success("Datos extraídos con éxito. Verifique antes de guardar.");
                setIsImportOpen(false);
                setIsModalOpen(true);
            } else {
                toast.error("No se pudieron extraer datos válidos.");
            }
        } catch (e) {
            toast.error("Error al procesar con IA.");
        } finally {
            setIsParsing(false);
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Gestión de Profesionales</h2>
                    <p className="text-slate-500">Administra abogados, notarios, alguaciles, peritos y tasadores</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsImportOpen(true)}
                        className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 shadow-sm"
                    >
                        <Icons.Sparkles className="w-4 h-4 mr-2 text-lex-gold" />
                        Importar con IA
                    </button>
                    <button 
                        onClick={openNewProfessionalModal}
                        className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800 shadow-sm"
                    >
                        <Icons.Plus className="w-4 h-4 mr-2" />
                        Nuevo {getRoleFromTab(activeTab)}
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200 mb-6 flex space-x-6 overflow-x-auto scrollbar-hide">
                {(['Abogados', 'Notarios', 'Alguaciles', 'Peritos', 'Tasadores'] as TabType[]).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                            activeTab === tab
                                ? 'border-lex-gold text-lex-900 font-bold'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
                            <tr>
                                <th className="p-4">Nombre / Cédula</th>
                                <th className="p-4">Contacto</th>
                                <th className="p-4">Rol / Jurisdicción</th>
                                <th className="p-4">Estado</th>
                                <th className="p-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredMembers.map(member => (
                                <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="p-4">
                                        <div className="font-bold text-slate-900">{member.name}</div>
                                        <div className="text-xs text-slate-500 font-mono mt-0.5">ID: {member.id.substring(0,8)}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="text-sm text-slate-700">{member.email}</div>
                                        <div className="text-xs text-slate-500">{member.phone || 'N/A'}</div>
                                    </td>
                                    <td className="p-4">
                                        <span className="bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded-full capitalize font-medium">
                                            {member.role}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                                            member.status === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                            {member.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                onClick={() => handleViewReport(member)} 
                                                className="text-slate-400 hover:text-lex-900 p-2 rounded hover:bg-slate-100 transition-colors" 
                                                title="Ver Ficha y Reporte"
                                            >
                                                <Icons.FileText className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(member.id)} className="text-slate-400 hover:text-red-600 p-2 rounded hover:bg-red-50 transition-colors">
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredMembers.length === 0 && (
                    <div className="p-12 text-center text-slate-400 flex-1 flex flex-col justify-center items-center">
                        <Icons.Users className="w-12 h-12 mb-4 opacity-20" />
                        <p>No hay {activeTab.toLowerCase()} registrados.</p>
                    </div>
                )}
            </div>

            {/* AI Import Modal */}
            <Modal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} title="Importar Profesional con IA">
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">Pegue aquí el texto libre con los datos del profesional (ej: firma de correo, mensaje de WhatsApp, texto escaneado).</p>
                    <textarea 
                        className="w-full h-32 border p-3 rounded-lg text-sm"
                        placeholder="Ej: Dr. Juan Pérez, Abogado, Cédula 001-..., Cel 809-..., Oficina en..."
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                    />
                    <button 
                        onClick={handleAiImport}
                        disabled={isParsing || !importText.trim()}
                        className="w-full bg-lex-gold text-white py-2 rounded-lg font-bold hover:bg-yellow-600 transition-colors disabled:opacity-50 flex justify-center items-center"
                    >
                        {isParsing ? <Icons.RotateCw className="w-4 h-4 animate-spin mr-2" /> : <Icons.Sparkles className="w-4 h-4 mr-2" />}
                        {isParsing ? 'Procesando...' : 'Extraer Datos'}
                    </button>
                </div>
            </Modal>

            {/* Detailed Professional Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Ficha de Registro: ${formData.role}`}>
                <div className="bg-slate-50 p-4 mb-4 rounded-lg border border-slate-200">
                    <p className="text-xs text-slate-500">
                        Complete los datos oficiales para la generación automática de instancias y actos.
                    </p>
                </div>
                <form onSubmit={handleAdd} className="space-y-6">
                    <div>
                        <h4 className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 mb-3 flex items-center">
                            <Icons.UserCog className="w-4 h-4 mr-2 text-lex-gold" />
                            Identidad y Personal
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Nombre Completo (Con Títulos)</label>
                                <input 
                                    required 
                                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" 
                                    placeholder="Ej: Dr. Carlos Ventura"
                                    value={formData.name} 
                                    onChange={e => setFormData({...formData, name: e.target.value})} 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Cédula / Pasaporte</label>
                                <input 
                                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" 
                                    placeholder="001-0000000-0"
                                    value={formData.identification} 
                                    onChange={e => setFormData({...formData, identification: e.target.value})} 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Rol en Firma</label>
                                <select 
                                    className="w-full border p-2.5 rounded-lg bg-white"
                                    value={formData.role}
                                    onChange={e => setFormData({...formData, role: e.target.value as any})}
                                >
                                    <option value="Abogado">Abogado</option>
                                    <option value="Notario">Notario</option>
                                    <option value="Alguacil">Alguacil</option>
                                    <option value="Perito">Perito</option>
                                    <option value="Tasador">Tasador</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 mb-3 flex items-center">
                            <Icons.Scale className="w-4 h-4 mr-2 text-lex-gold" />
                            Datos Profesionales
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                                    {formData.role === 'Notario' ? 'Número de Notaría / Colegiatura' : 
                                     formData.role === 'Alguacil' ? 'Matrícula / Tribunal' : 
                                     'Exequatur / Colegiatura'}
                                </label>
                                <input 
                                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" 
                                    placeholder="Ej: Colegiatura No. 12345-67"
                                    value={formData.exequatur} 
                                    onChange={e => setFormData({...formData, exequatur: e.target.value})} 
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 mb-3 flex items-center">
                            <Icons.MapPin className="w-4 h-4 mr-2 text-lex-gold" />
                            Contacto y Ubicación
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Email Profesional</label>
                                <input 
                                    required 
                                    type="email" 
                                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" 
                                    value={formData.email} 
                                    onChange={e => setFormData({...formData, email: e.target.value})} 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Teléfono Móvil</label>
                                <input 
                                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" 
                                    placeholder="809-000-0000"
                                    value={formData.phone} 
                                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Dirección Física (Para Actos)</label>
                                <input 
                                    className="w-full border p-2.5 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none" 
                                    placeholder="Calle Principal #1, Sector, Ciudad"
                                    value={formData.address} 
                                    onChange={e => setFormData({...formData, address: e.target.value})} 
                                />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-lex-900 text-white py-3 rounded-xl hover:bg-lex-800 transition-colors font-medium shadow-lg">
                        Guardar Ficha Profesional
                    </button>
                </form>
            </Modal>

            {/* Activity Report Modal */}
            <Modal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} title={`Expediente: ${selectedMember?.name}`}>
                {reportData && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                                <h4 className="text-slate-500 text-xs uppercase font-bold mb-1">Horas Facturables</h4>
                                <p className="text-2xl font-bold text-lex-gold">{reportData.timeOnline}</p>
                            </div>
                             <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                                <h4 className="text-slate-500 text-xs uppercase font-bold mb-1">Actos Firmados</h4>
                                <p className="text-2xl font-bold text-lex-900">{reportData.tasksCompleted}</p>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                                <Icons.Clock className="w-4 h-4 mr-2" /> Actividad Reciente
                            </h4>
                            <div className="border border-slate-200 rounded-lg overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="p-3">Acción</th>
                                            <th className="p-3 text-right">Fecha</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {reportData.interactions.map((log, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50">
                                                <td className="p-3 font-medium text-slate-700">{log.action}</td>
                                                <td className="p-3 text-right text-slate-500">{log.date}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex justify-end">
                             <button onClick={() => toast.info("Generando certificación...")} className="text-sm text-lex-gold hover:underline font-medium">
                                 Imprimir Certificación de Servicio
                             </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default TeamManager;
