
import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Document, View } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

// Mock function for DocumentManager needing to switch views
// In a real app, this would likely be passed via props or handled by a router hook
// Since we are using a state-based router in App.tsx, we need a way to change it.
// Assuming we can access the setCurrentView from App via a prop or context if we refactored.
// For now, we will assume AppContext doesn't expose `setCurrentView` directly but relies on `navToCaseId` or similar.
// However, the cleanest way without refactoring AppContext interface too much is to just use window.location or similar hack?
// No, let's fix it properly. App.tsx passes `setCurrentView` to Dashboard/Sidebar.
// DocumentManager is rendered by App.tsx. We should update App.tsx to pass `setCurrentView` to DocumentManager if possible,
// or better yet, add `setCurrentView` to AppContext. But AppContext is data-centric.
// Let's modify DocumentManager to accept a prop `onNavigate` like CalendarManager.

interface DocumentManagerProps {
    onNavigate?: (view: View) => void;
}

const DocumentManager: React.FC<DocumentManagerProps> = ({ onNavigate }) => {
    const { documents, cases, addDocument, deleteDocument } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Upload State
    const [docTitle, setDocTitle] = useState('');
    const [docType, setDocType] = useState<Document['type']>('Pleading');
    const [docStatus, setDocStatus] = useState<Document['status']>('Draft');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Filter State
    const [filterTitle, setFilterTitle] = useState('');
    const [filterType, setFilterType] = useState<string>('All');
    const [filterDate, setFilterDate] = useState('');
    const [filterCaseId, setFilterCaseId] = useState<string>('All');
    const [isFilterExpanded, setIsFilterExpanded] = useState(false);

    const filteredDocuments = documents.filter(doc => {
        const matchTitle = doc.title.toLowerCase().includes(filterTitle.toLowerCase());
        const matchType = filterType === 'All' || doc.type === filterType;
        const matchDate = !filterDate || doc.date === filterDate;
        const matchCase = filterCaseId === 'All' || doc.caseId === filterCaseId;
        return matchTitle && matchType && matchDate && matchCase;
    });

    const handleUpload = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Use filename as title if title is empty
        const finalTitle = docTitle || selectedFile?.name || 'Documento sin título';

        const newDoc: Document = {
            id: Date.now().toString(),
            title: finalTitle,
            type: docType,
            date: new Date().toISOString().split('T')[0],
            status: docStatus,
            content: selectedFile ? `File: ${selectedFile.name}` : undefined
        };
        addDocument(newDoc);
        toast.success("Documento guardado correctamente");
        setIsModalOpen(false);
        
        // Reset Form
        setDocTitle('');
        setDocStatus('Draft');
        setSelectedFile(null);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            if (!docTitle) {
                setDocTitle(file.name.split('.')[0]);
            }
        }
    };

    const clearFilters = () => {
        setFilterTitle('');
        setFilterType('All');
        setFilterDate('');
        setFilterCaseId('All');
    };

    const handleAiGenerate = () => {
        if (onNavigate) {
            onNavigate(View.AI_EDITOR);
        } else {
            // Fallback if prop not passed (though App.tsx will be updated)
            console.warn("Navigation prop missing in DocumentManager");
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Gestión Documental</h2>
                    <p className="text-slate-500">Repositorio y Generador de Actos</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={handleAiGenerate} 
                        className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 shadow-sm"
                    >
                        <Icons.Sparkles className="w-4 h-4 mr-2 text-lex-gold" />
                        Generar con IA
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800 shadow-sm">
                        <Icons.FileText className="w-4 h-4 mr-2" />
                        Subir Manual
                    </button>
                </div>
            </div>

            {/* Advanced Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 transition-all duration-300">
                <div className="flex items-center gap-2 mb-2">
                    <div className="relative flex-1">
                        <Icons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input 
                            type="text" 
                            placeholder="Buscar por nombre del documento..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-lex-gold outline-none"
                            value={filterTitle}
                            onChange={(e) => setFilterTitle(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                        className={`p-2 rounded-lg border flex items-center gap-2 text-sm font-medium transition-colors ${isFilterExpanded ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Icons.Settings className="w-4 h-4" />
                        Filtros Avanzados
                    </button>
                </div>

                {isFilterExpanded && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 animate-fadeIn">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Tipo de Documento</label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-1 focus:ring-lex-gold outline-none"
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                            >
                                <option value="All">Todos los tipos</option>
                                <option value="Pleading">Escrito Judicial</option>
                                <option value="Contract">Contrato</option>
                                <option value="Evidence">Prueba</option>
                                <option value="Invoice">Factura</option>
                                <option value="Other">Otro</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Fecha de Creación</label>
                            <input 
                                type="date" 
                                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-1 focus:ring-lex-gold outline-none"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Caso Asociado</label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-1 focus:ring-lex-gold outline-none"
                                value={filterCaseId}
                                onChange={(e) => setFilterCaseId(e.target.value)}
                            >
                                <option value="All">Cualquier caso</option>
                                {cases.map(c => (
                                    <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-3 flex justify-end">
                            <button 
                                onClick={clearFilters}
                                className="text-xs text-slate-500 hover:text-red-500 transition-colors flex items-center"
                            >
                                <Icons.X className="w-3 h-3 mr-1" /> Limpiar Filtros
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
                            <tr>
                                <th className="p-4">Documento</th>
                                <th className="p-4">Tipo</th>
                                <th className="p-4">Caso</th>
                                <th className="p-4">Fecha</th>
                                <th className="p-4">Estado</th>
                                <th className="p-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredDocuments.map(doc => {
                                const linkedCase = cases.find(c => c.id === doc.caseId);
                                return (
                                    <tr key={doc.id} className="hover:bg-slate-50 group transition-colors">
                                        <td className="p-4 font-medium text-slate-900 flex items-center">
                                            <Icons.FileText className="w-4 h-4 mr-3 text-lex-gold" />
                                            {doc.title}
                                        </td>
                                        <td className="p-4 text-slate-600 text-sm">{doc.type}</td>
                                        <td className="p-4 text-slate-500 text-xs">
                                            {linkedCase ? (
                                                <span className="flex items-center text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-fit">
                                                    <Icons.Briefcase className="w-3 h-3 mr-1" />
                                                    {linkedCase.id}
                                                </span>
                                            ) : '-'}
                                        </td>
                                        <td className="p-4 text-slate-500 text-sm font-mono">{doc.date}</td>
                                        <td className="p-4">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                                doc.status === 'Final' ? 'bg-green-100 text-green-700' :
                                                doc.status === 'Signed' ? 'bg-blue-100 text-blue-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {doc.status === 'Draft' ? 'Borrador' : doc.status === 'Final' ? 'Final' : 'Firmado'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button onClick={() => deleteDocument(doc.id)} className="text-slate-400 hover:text-red-600 transition-colors p-1 hover:bg-red-50 rounded">
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 {filteredDocuments.length === 0 && (
                    <div className="p-12 text-center text-slate-400 flex-1 flex flex-col justify-center items-center">
                        <Icons.Search className="w-12 h-12 mb-4 opacity-20" />
                        <p>No se encontraron documentos con los filtros actuales.</p>
                    </div>
                )}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Documento">
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Nombre del Archivo</label>
                        <input className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-lex-gold outline-none" value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="Ej: Demanda Laboral..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Tipo</label>
                            <select className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-lex-gold outline-none" value={docType} onChange={e => setDocType(e.target.value as any)}>
                                <option value="Pleading">Escrito Judicial</option>
                                <option value="Contract">Contrato</option>
                                <option value="Evidence">Prueba</option>
                                <option value="Other">Otro</option>
                            </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium mb-1">Estado</label>
                             <select className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-lex-gold outline-none" value={docStatus} onChange={e => setDocStatus(e.target.value as any)}>
                                <option value="Draft">Borrador</option>
                                <option value="Final">Final</option>
                                <option value="Signed">Firmado</option>
                             </select>
                        </div>
                    </div>
                    
                    <div 
                        className="p-6 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300 text-center hover:bg-slate-100 transition-colors cursor-pointer group"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div className="flex justify-center mb-3">
                            <div className="p-3 bg-white rounded-full shadow-sm">
                                {selectedFile ? <Icons.CheckCircle2 className="w-6 h-6 text-green-500" /> : <Icons.UploadCloud className="w-6 h-6 text-lex-gold" />}
                            </div>
                        </div>
                        {selectedFile ? (
                            <div>
                                <p className="text-sm font-bold text-slate-800">{selectedFile.name}</p>
                                <p className="text-xs text-slate-500">{(selectedFile.size / 1024).toFixed(1)} KB - Listo para subir</p>
                            </div>
                        ) : (
                            <div>
                                <p className="text-sm font-medium text-slate-700">Haga click para seleccionar</p>
                                <p className="text-xs text-slate-500 mt-1">Soporta PDF, DOCX, DOC</p>
                            </div>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            className="hidden" 
                            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleFileChange}
                        />
                    </div>

                    <button type="submit" className="w-full bg-lex-900 text-white py-2 rounded-lg hover:bg-lex-800 transition-colors">
                        {selectedFile ? 'Subir y Guardar' : 'Crear Registro sin Archivo'}
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default DocumentManager;
