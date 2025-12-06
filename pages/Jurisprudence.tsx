
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JurisprudenceItem } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

const Jurisprudence: React.FC = () => {
    const { jurisprudence, toggleFavoriteJurisprudence } = useApp();
    const [searchTerm, setSearchTerm] = useState('');
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<JurisprudenceItem | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    
    // Filter States
    const [filterCourt, setFilterCourt] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [filterTag, setFilterTag] = useState('');

    const filtered = jurisprudence.filter(j => {
        const matchesSearch = j.title.toLowerCase().includes(searchTerm.toLowerCase()) || j.summary.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCourt = !filterCourt || j.court.toLowerCase().includes(filterCourt.toLowerCase());
        const matchesDate = !filterDate || j.date >= filterDate;
        const matchesTag = !filterTag || j.tags.some(t => t.toLowerCase().includes(filterTag.toLowerCase()));
        
        return matchesSearch && matchesCourt && matchesDate && matchesTag;
    });

    const handleOpenShare = (item: JurisprudenceItem) => {
        setSelectedItem(item);
        setIsShareModalOpen(true);
    };

    const handleShare = (platform: 'twitter' | 'linkedin' | 'copy') => {
        if (!selectedItem) return;
        
        const shareUrl = `https://praxislex.com/jurisprudence/${selectedItem.id}`;
        const text = `Revisando este fallo en Praxis Lex: ${selectedItem.title}`;

        if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
        } else if (platform === 'linkedin') {
            window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank');
        } else if (platform === 'copy') {
            navigator.clipboard.writeText(shareUrl);
            toast.success("Enlace copiado al portapapeles");
        }
        setIsShareModalOpen(false);
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Jurisprudencia</h2>
                    <p className="text-slate-500">Buscador Inteligente de Fallos y Doctrina (RAG)</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200 mb-8">
                <div className="relative flex items-center gap-2">
                    <div className="relative flex-1">
                        <Icons.Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
                        <input 
                            className="w-full pl-12 pr-4 py-4 text-lg border border-slate-200 rounded-lg focus:ring-2 focus:ring-lex-gold outline-none"
                            placeholder="Describa el concepto jurídico o caso a buscar..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className={`p-4 border rounded-lg hover:bg-slate-50 ${showFilters ? 'bg-slate-100 border-lex-gold' : 'border-slate-200'}`}>
                        <Icons.Settings className="w-6 h-6 text-slate-600" />
                    </button>
                </div>

                {showFilters && (
                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tribunal / Corte</label>
                            <input className="w-full p-2 border rounded-lg text-sm" placeholder="Ej: Suprema Corte" value={filterCourt} onChange={e => setFilterCourt(e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">A partir de Fecha</label>
                            <input type="date" className="w-full p-2 border rounded-lg text-sm" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Etiqueta / Materia</label>
                            <input className="w-full p-2 border rounded-lg text-sm" placeholder="Ej: Civil" value={filterTag} onChange={e => setFilterTag(e.target.value)} />
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-4">
                {filtered.map(item => (
                    <div key={item.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-lex-gold/50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-semibold text-lex-gold uppercase tracking-wider">{item.court} — {item.date}</span>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleOpenShare(item)} 
                                    className="text-slate-300 hover:text-blue-500 transition-colors"
                                    title="Compartir"
                                >
                                    <Icons.Share2 className="w-5 h-5" />
                                </button>
                                <button onClick={() => toggleFavoriteJurisprudence(item.id)} className="text-slate-300 hover:text-yellow-500 transition-colors">
                                    <Icons.Star className={`w-5 h-5 ${item.isFavorite ? 'text-yellow-500 fill-yellow-500' : ''}`} />
                                </button>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                        <p className="text-slate-600 mb-4">{item.summary}</p>
                        <div className="flex gap-2">
                            {item.tags.map(tag => (
                                <span key={tag} className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full">#{tag}</span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <Modal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title="Compartir Noticia">
                <div className="space-y-4">
                    <p className="text-sm text-slate-600 mb-4">Seleccione una opción para compartir <strong>{selectedItem?.title}</strong>:</p>
                    
                    <button 
                        onClick={() => handleShare('twitter')}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-[#1DA1F2] text-white hover:bg-opacity-90 transition-colors font-medium"
                    >
                        <Icons.Twitter className="w-5 h-5 mr-2" />
                        Compartir en Twitter
                    </button>

                    <button 
                        onClick={() => handleShare('linkedin')}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-[#0077b5] text-white hover:bg-opacity-90 transition-colors font-medium"
                    >
                        <Icons.Linkedin className="w-5 h-5 mr-2" />
                        Compartir en LinkedIn
                    </button>

                    <button 
                        onClick={() => handleShare('copy')}
                        className="w-full flex items-center justify-center p-3 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium border border-slate-300"
                    >
                        <Icons.Link className="w-5 h-5 mr-2" />
                        Copiar Enlace
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default Jurisprudence;
