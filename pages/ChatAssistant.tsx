import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useLiveVoice } from '../hooks/useLiveVoice';
import { MASTER_AI_PROMPT } from '../services/ai_system_prompt';
import { analyzeMultipleFilesWithGemini, sendMessageStreamToGemini } from '../services/geminiService';
import * as Icons from '../components/Icons';
import { toast } from 'react-toastify';
import { ChatMessage, AttachedFile } from '../types';
import { PraxisLogo } from '../components/Icons';

const ChatAssistant: React.FC = () => {
    const { cases, clients, firmProfile, documents, navToCaseId, currentUser, events, addCase, addClient, addEvent } = useApp();
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>(() => {
        const saved = localStorage.getItem('praxis_chat_history');
        if (!saved) {
            return [{
                id: 'init',
                role: 'model',
                text: "Bienvenido al núcleo de Praxis Lex. Soy su arquitecto legal de IA. ¿Qué operación estratégica ejecutaremos hoy?",
                timestamp: new Date()
            }];
        }
        return JSON.parse(saved);
    });
    const [isLoading, setIsLoading] = useState(false);
    const [activeTool, setActiveTool] = useState<'none' | 'analyze'>('none');
    const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);

    // --- NEW LIVE VOICE HOOK ---
    const { state: voiceState, volumeLevel, startSession, disconnect } = useLiveVoice();

    // Layout State: 'chat' | 'document'
    const [viewMode, setViewMode] = useState<'chat' | 'document'>('chat');
    const [liveDocumentContent, setLiveDocumentContent] = useState('');

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        localStorage.setItem('praxis_chat_history', JSON.stringify(messages));
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const contextData = {
        currentUser, firmProfile, cases, clients, documents, navToCaseId, events,
        // Actions for Tools
        addCase, addClient, addEvent
    };

    const extractDoc = (text: string) => {
        const tagMatch = text.match(/\[praxislex-document\]([\s\S]*?)\[\/praxislex-document\]/);
        if (tagMatch && tagMatch[1]) return tagMatch[1].trim();
        const htmlMatch = text.match(/(<!DOCTYPE html>[\s\S]*?<\/html>|<html[\s\S]*?<\/html>)/i);
        if (htmlMatch) return htmlMatch[0];
        return "";
    };

    const handleSend = async () => {
        if (!input.trim() && attachedFiles.length === 0) return;
        if (isLoading) return;

        let effectiveTool = activeTool;
        if (activeTool === 'none' && attachedFiles.length > 0) effectiveTool = 'analyze';

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: input || (effectiveTool === 'analyze' ? `Analizar ${attachedFiles.length} documentos adjuntos` : ''),
            timestamp: new Date(),
            mediaUrl: attachedFiles.length > 0 && attachedFiles[0].type === 'image' ? attachedFiles[0].preview : undefined
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        const aiMsgId = (Date.now() + 1).toString();

        try {
            let responseText = "";
            const systemInstruction = MASTER_AI_PROMPT;

            if (effectiveTool === 'analyze' && attachedFiles.length > 0) {
                setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: `Analizando ${attachedFiles.length} archivo(s)...`, timestamp: new Date(), isStreaming: true }]);

                const parts = [];
                let extractedText = "";
                for (const fileObj of attachedFiles) {
                    if (fileObj.type === 'image') parts.push({ base64: fileObj.preview, mimeType: 'image/png' });
                    else extractedText += `\n[Texto de ${fileObj.file.name}]\n`;
                }

                // Call unified analysis service
                responseText = await analyzeMultipleFilesWithGemini(parts, `${systemInstruction}\n\n${userMsg.text}\n${extractedText}`, contextData);
            } else {
                setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: '', timestamp: new Date(), isStreaming: true }]);

                const augmentedMessage = `${systemInstruction}\n\nUser Query: ${userMsg.text}`;
                const streamResult = await sendMessageStreamToGemini(augmentedMessage, contextData, messages);

                for await (const chunk of streamResult) {
                    const chunkText = chunk.text || '';
                    responseText += chunkText;
                    setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, text: responseText } : msg));
                }
            }

            setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, text: responseText, isStreaming: false } : msg));

            const docHtml = extractDoc(responseText);
            if (docHtml) {
                setLiveDocumentContent(docHtml);
                setViewMode('document');
                toast.success("Documento generado. Cambiando a vista de lectura.");
            }

            setAttachedFiles([]);
        } catch (error: any) {
            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Error: ${error.message}`, timestamp: new Date() }]);
            toast.error("Ha ocurrido un error en el procesamiento.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            files.forEach((file: File) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setAttachedFiles(prev => [...prev, { file, preview: reader.result as string, type: file.type.startsWith('image') ? 'image' : 'doc', size: file.size }]);
                };
                reader.readAsDataURL(file);
            });
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDownload = () => {
        if (!liveDocumentContent) return;
        const blob = new Blob(['\ufeff', liveDocumentContent], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Chat_Document_${Date.now()}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex h-full bg-slate-100 relative animate-fadeIn overflow-hidden">
            {viewMode === 'chat' ? (
                <div className="flex flex-col w-full h-full">
                    {/* Header with Visualizer */}
                    <div className="h-16 bg-white border-b border-slate-200 flex items-center px-4 justify-between shadow-sm">
                        <div className="flex items-center">
                            <PraxisLogo className="w-8 h-8 mr-3" />
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">Asistente IA</h2>
                                {voiceState !== 'idle' && (
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${voiceState === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`} />
                                        <span className="text-xs font-mono text-slate-500 uppercase">{voiceState}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Live Voice Controls */}
                        <div className="flex items-center gap-4">
                            {voiceState !== 'idle' && (
                                <div className="flex items-center gap-1 h-8">
                                    {[...Array(5)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="w-1 bg-lex-gold rounded-full transition-all duration-75"
                                            style={{
                                                height: `${Math.max(4, Math.min(24, volumeLevel * 100 * (Math.random() + 0.5)))}px`
                                            }}
                                        />
                                    ))}
                                </div>
                            )}

                            <button
                                onClick={voiceState === 'idle' ? startSession : disconnect}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${voiceState === 'idle'
                                    ? 'bg-slate-900 text-white hover:bg-slate-800'
                                    : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                                    }`}
                            >
                                {voiceState === 'idle' ? (
                                    <>
                                        <Icons.Mic className="w-4 h-4" />
                                        <span>Live Mode</span>
                                    </>
                                ) : (
                                    <>
                                        <Icons.Square className="w-3 h-3 fill-current" />
                                        <span>Terminar</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50">
                        {messages.length === 0 && voiceState === 'idle' && (
                            <div className="flex flex-col items-center justify-center h-full opacity-50">
                                <Icons.Headphones className="w-16 h-16 text-slate-300 mb-4" />
                                <p className="text-slate-500 text-sm">Hable naturalmente con Praxis Lex usando "Live Mode"</p>
                                <div className="mt-4 flex gap-2">
                                    <button onClick={() => setInput("Revisar próximas pericias")} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs text-slate-600 hover:bg-slate-100">Revisar Pericias</button>
                                </div>
                            </div>
                        )}
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-lex-gold flex items-center justify-center mr-2 text-white font-bold text-xs shadow-lg">AI</div>}
                                <div className={`max-w-[85%] p-4 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${msg.role === 'user' ? 'bg-lex-900 text-white shadow-md' : 'bg-white border border-slate-200 shadow-sm text-slate-700'}`}>
                                    {msg.text.replace(/\[praxislex-document\][\s\S]*?\[\/praxislex-document\]/g, "📄 [Documento Generado]")}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Text Input Area (Fallback) */}
                    <div className="p-4 bg-white border-t border-slate-200">
                        <div className="flex gap-2 items-center">
                            <button onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><Icons.Paperclip className="w-5 h-5" /></button>
                            <input type="file" ref={fileInputRef} multiple className="hidden" onChange={handleFileSelect} />

                            <input
                                className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-lex-gold/50 outline-none transition-shadow shadow-inner bg-slate-50"
                                placeholder="Escriba un mensaje (La voz es gestionada por Live Mode arriba)..."
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                            />
                            <button onClick={handleSend} className="p-3 bg-lex-900 text-white rounded-xl hover:bg-lex-800 shadow-lg"><Icons.Send className="w-5 h-5" /></button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col w-full h-full bg-slate-200">
                    <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shadow-sm">
                        <div className="flex items-center text-slate-700 font-bold text-sm">
                            <Icons.FileText className="w-4 h-4 mr-2 text-lex-gold" /> Vista de Documento
                        </div>
                        <div className="flex gap-2">
                            <button onClick={handleDownload} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-xs font-bold hover:bg-blue-100">Descargar Word</button>
                            <button onClick={() => setViewMode('chat')} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded text-xs font-bold hover:bg-slate-200">Volver al Chat</button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto p-8 flex justify-center">
                        <iframe
                            srcDoc={liveDocumentContent}
                            className="w-[210mm] min-h-[297mm] bg-white shadow-2xl"
                            style={{ border: 'none' }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatAssistant;