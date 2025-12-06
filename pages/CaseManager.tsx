

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CaseStatus, CaseType, LegalCase } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

const CaseManager: React.FC = () => {
    const { cases, clients, addCase, updateCase, deleteCase, isTutorialActive, completeTutorial, navToCaseId, setNavToCaseId } = useApp();
    const [filter, setFilter] = useState<CaseStatus | 'All'>('All');
    const [filterStage, setFilterStage] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCase, setEditingCase] = useState<LegalCase | null>(null);
    
    // Share State
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [caseToShare, setCaseToShare] = useState<LegalCase | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<LegalCase>>({
        type: CaseType.CIVIL,
        status: CaseStatus.OPEN
    });

    // TUTORIAL LISTENER
    useEffect(() => {
        if (isTutorialActive) {
            // Slight delay for smooth transition from Dashboard to Cases
            const timer = setTimeout(() => {
                setEditingCase(null);
                setFormData({ type: CaseType.CIVIL, status: CaseStatus.OPEN, createdAt: new Date().toISOString() });
                setIsModalOpen(true);
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [isTutorialActive]);

    // AUTO-NAVIGATE TO CASE LISTENER
    useEffect(() => {
        if (navToCaseId) {
            const foundCase = cases.find(c => c.id === navToCaseId);
            if (foundCase) {
                // Wait for render
                setTimeout(() => {
                   handleOpenModal(foundCase);
                   setNavToCaseId(null); // Clear navigation state
                }, 100);
            } else {
                toast.warning("No se encontró el caso solicitado.");
                setNavToCaseId(null);
            }
        }
    }, [navToCaseId, cases]);

    // Get unique stages for filter dropdown
    const availableStages = Array.from(new Set(cases.map(c => c.stage).filter(Boolean)));

    const filteredCases = cases.filter(c => {
        const matchesStatus = filter === 'All' || c.status === filter;
        const matchesStage = filterStage === 'All' || c.stage === filterStage;
        
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = c.title.toLowerCase().includes(searchLower) || 
                              c.clientName.toLowerCase().includes(searchLower) ||
                              c.id.toLowerCase().includes(searchLower) ||
                              (c.responsible && c.responsible.toLowerCase().includes(searchLower)) ||
                              (c.stage && c.stage.toLowerCase().includes(searchLower));
        
        return matchesStatus && matchesStage && matchesSearch;
    });

    const handleOpenModal = (c?: LegalCase) => {
        if (c) {
            setEditingCase(c);
            setFormData(c);
        } else {
            setEditingCase(null);
            setFormData({ type: CaseType.CIVIL, status: CaseStatus.OPEN, createdAt: new Date().toISOString() });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Find client name based on ID
        const selectedClient = clients.find(cl => cl.id === formData.clientId);
        const finalData = {
            ...formData,
            clientName: selectedClient?.name || 'Unknown',
            id: editingCase ? editingCase.id : `CASO-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
            matter: formData.matter || formData.type // Ensure matter is set
        } as LegalCase;

        if (editingCase) {
            updateCase(finalData);
            toast.success("Caso actualizado correctamente");
        } else {
            addCase(finalData);
            if (isTutorialActive) {
                toast.success("¡Excelente! Has creado tu primer caso.");
                completeTutorial();
            } else {
                toast.success("Nuevo caso creado");
            }
        }
        setIsModalOpen(false);
    };

    const handleDelete = (id: string) => {
        if(window.confirm("¿Está seguro de eliminar este caso? Esta acción no se puede deshacer.")) {
            deleteCase(id);
            toast.info("Caso eliminado");
        }
    };

    const handleShareClick = (c: LegalCase) => {
        setCaseToShare(c);
        setIsShareModalOpen(true);
    };

    const handleSocialShare = (platform: 'twitter' | 'linkedin' | 'copy') => {
        if (!caseToShare) return;
        const url = `https://praxislex.com/cases/${caseToShare.id}`;
        const text = `Revisando caso en Praxis Lex: ${caseToShare.title}`;

        if (platform === 'twitter') {
             window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
        } else if (platform === 'linkedin') {
             window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
        } else {
            navigator.clipboard.writeText(url);
            toast.success("Enlace copiado al portapapeles");
        }
        setIsShareModalOpen(false);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        if (isTutorialActive) {
            // If they close without saving during tutorial, we still mark as complete to stop pestering
            completeTutorial();
            toast.info("Tutorial finalizado.");
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Casos</h2>
                    <p className="text-slate-500">Gestiona todos tus expedientes jurídicos</p>
                </div>
                <button 
                    onClick={() => handleOpenModal()}
                    className={`flex items-center bg-lex-900 hover:bg-lex-800 text-white px-4 py-2 rounded-lg shadow transition-all ${isTutorialActive ? 'ring-4 ring-lex-gold animate-pulse' : ''}`}
                >
                    <Icons.Plus className="w-4 h-4 mr-2" />
                    Nuevo Caso
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input 
                        type="text" 
                        placeholder="Buscar por título, número, cliente, responsable..."
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-lex-gold focus:border-lex-gold outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                {/* Stage Filter */}
                <select 
                    className="w-full md:w-48 border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-lex-gold outline-none"
                    value={filterStage}
                    onChange={(e) => setFilterStage(e.target.value)}
                >
                    <option value="All">Todas las Etapas</option>
                    {availableStages.map(stage => (
                        <option key={stage} value={stage as string}>{stage}</option>
                    ))}
                </select>

                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide w-full md:w-auto">
                    {['All', ...Object.values(CaseStatus)].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status as CaseStatus | 'All')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border ${
                                filter === status
                                    ? 'bg-lex-900 text-white border-lex-900'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            {status === 'All' ? 'Todos' : status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                <th className="p-4 font-semibold whitespace-nowrap">Número</th>
                                <th className="p-4 font-semibold">Título</th>
                                <th className="p-4 font-semibold">Cliente</th>
                                <th className="p-4 font-semibold">Materia</th>
                                <th className="p-4 font-semibold">Juzgado</th>
                                <th className="p-4 font-semibold">Etapa</th>
                                <th className="p-4 font-semibold">Responsable</th>
                                <th className="p-4 font-semibold text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredCases.map((c) => (
                                <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="p-4 text-sm font-mono text-slate-500 whitespace-nowrap">{c.id}</td>
                                    <td className="p-4">
                                        <div className="font-medium text-slate-900">{c.title}</div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-700">{c.clientName}</td>
                                    <td className="p-4 text-sm text-slate-600 capitalize">
                                        {c.matter || c.type}
                                    </td>
                                    <td className="p-4 text-sm text-slate-500">
                                        {c.court || 'N/A'}
                                    </td>
                                    <td className="p-4 text-sm text-slate-500 capitalize">
                                        {c.stage || 'N/A'}
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">
                                        {c.responsible || 'N/A'}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end space-x-2">
                                            <button onClick={() => handleShareClick(c)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Compartir">
                                                <Icons.Share2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleOpenModal(c)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                                                <Icons.Settings className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredCases.length === 0 && (
                    <div className="p-12 text-center text-slate-400 flex-1 flex flex-col justify-center items-center">
                        <Icons.Search className="w-12 h-12 mb-4 opacity-20" />
                        <p>No se encontraron casos.</p>
                    </div>
                )}
            </div>

            {/* Share Modal */}
            <Modal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title="Compartir Caso">
                <div className="space-y-4">
                    <p className="text-sm text-slate-600 mb-4">Seleccione una opción para compartir el caso <strong>{caseToShare?.title}</strong>:</p>
                    
                    <button 
                        onClick={() => handleSocialShare('twitter')}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-[#1DA1F2] text-white hover:bg-opacity-90 transition-colors font-medium"
                    >
                        <Icons.Twitter className="w-5 h-5 mr-2" />
                        Compartir en Twitter
                    </button>

                    <button 
                        onClick={() => handleSocialShare('linkedin')}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-[#0077b5] text-white hover:bg-opacity-90 transition-colors font-medium"
                    >
                        <Icons.Linkedin className="w-5 h-5 mr-2" />
                        Compartir en LinkedIn
                    </button>

                    <button 
                        onClick={() => handleSocialShare('copy')}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium border border-slate-300"
                    >
                        <Icons.Link className="w-5 h-5 mr-2" />
                        Copiar Enlace Seguro
                    </button>
                </div>
            </Modal>

            {/* Create/Edit Modal */}
            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingCase ? "Editar Caso" : "Nuevo Caso"}>
                {isTutorialActive && (
                    <div className="bg-lex-gold/10 border-l-4 border-lex-gold p-4 mb-4 rounded-r-lg">
                        <h4 className="font-bold text-lex-900 text-sm">Paso 1: Información Inicial</h4>
                        <p className="text-xs text-slate-700 mt-1">Completa los campos obligatorios para registrar tu primer expediente en el sistema.</p>
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Título / Carátula <span className="text-red-500">*</span>
                        </label>
                        <input 
                            required 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                            value={formData.title || ''}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                            placeholder="Ej: García vs. Constructora Norte (Obligatorio)"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Cliente <span className="text-red-500">*</span>
                        </label>
                        <select 
                            required
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                            value={formData.clientId || ''}
                            onChange={e => setFormData({...formData, clientId: e.target.value})}
                        >
                            <option value="">Seleccione un cliente</option>
                            {clients.map(cl => (
                                <option key={cl.id} value={cl.id}>{cl.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Materia / Área</label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                                value={formData.matter || formData.type}
                                onChange={e => setFormData({...formData, matter: e.target.value, type: e.target.value})}
                            >
                                {Object.values(CaseType).map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-2"
                                value={formData.status}
                                onChange={e => setFormData({...formData, status: e.target.value as CaseStatus})}
                            >
                                {Object.values(CaseStatus).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Juzgado / Tribunal</label>
                            <input 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                                value={formData.court || ''}
                                onChange={e => setFormData({...formData, court: e.target.value})}
                                placeholder="Ej: Juzgado de Paz"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Etapa Procesal</label>
                            <input 
                                className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                                value={formData.stage || ''}
                                onChange={e => setFormData({...formData, stage: e.target.value})}
                                placeholder="Ej: Audiencia Preliminar"
                            />
                        </div>
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Abogado Responsable</label>
                         <input 
                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                            value={formData.responsible || ''}
                            onChange={e => setFormData({...formData, responsible: e.target.value})}
                            placeholder="Ej: Dr. Carlos Ventura"
                        />
                    </div>

                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                        <textarea 
                            className="w-full border border-slate-300 rounded-lg p-2 h-24 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                            value={formData.description || ''}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                            placeholder="Detalles del caso, hechos relevantes..."
                        />
                    </div>
                    <div className="pt-4">
                        <button type="submit" className="w-full bg-lex-900 text-white py-2 rounded-lg hover:bg-lex-800 transition-colors">
                            {editingCase ? "Guardar Cambios" : "Crear Caso"}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default CaseManager;