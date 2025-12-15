import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VirtualRoomLink } from '../types';
import * as Icons from '../components/Icons';
import Modal from '../components/Modal';

const VirtualRoom: React.FC = () => {
    const { virtualRooms, addVirtualRoom } = useApp();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState('');

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        const link = `https://meet.praxislex.com/${Math.random().toString(36).substring(7)}`;
        addVirtualRoom({
            id: Date.now().toString(),
            title,
            link,
            scheduledFor: new Date().toISOString(),
            participants: []
        });
        setIsModalOpen(false);
        setTitle('');
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full flex flex-col animate-fadeIn">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Sala Virtual</h2>
                    <p className="text-slate-500">Videoconferencias encriptadas para audiencias</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800">
                    <Icons.Video className="w-4 h-4 mr-2" />
                    Generar Link
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {virtualRooms.map(room => (
                    <div key={room.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-10">
                            <Icons.Bot className="w-24 h-24" />
                        </div>

                        <div className="flex items-center justify-between mb-4 relative z-10">
                            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                                <Icons.Video className="w-5 h-5 text-purple-600" />
                            </div>
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                                Activa
                            </span>
                        </div>
                        <h3 className="font-bold text-lg mb-2 relative z-10">{room.title}</h3>
                        <div className="bg-slate-50 p-2 rounded text-xs text-slate-500 font-mono break-all mb-4 relative z-10">
                            {room.link}
                        </div>

                        <div className="flex items-center mb-4 text-xs text-lex-gold font-medium bg-lex-gold/5 p-2 rounded border border-lex-gold/20">
                            <Icons.Bot className="w-4 h-4 mr-2" />
                            <span>AI Assistant Monitorizando (Transcripción Activa)</span>
                        </div>

                        <button className="mt-auto w-full bg-slate-900 text-white py-2 rounded hover:bg-slate-800 transition-colors relative z-10">
                            Entrar a Sala
                        </button>
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Crear Reunión">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Nombre de la reunión</label>
                        <input required className="w-full border p-2 rounded-lg" value={title} onChange={e => setTitle(e.target.value)} />
                    </div>
                    <button type="submit" className="w-full bg-lex-900 text-white py-2 rounded-lg">Generar</button>
                </form>
            </Modal>
        </div>
    );
};

export default VirtualRoom;