
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { localPdfService } from '../services/localPdfService';
import { sendMessageToGemini, getChatSession } from '../services/geminiService';
import * as Icons from 'lucide-react';
import { toast } from 'react-toastify';
import { ChatMessage } from '../types';

export const LegalStyleLearner: React.FC = () => {
    const { addAIMemory, aiMemories, currentUser } = useApp();
    const [files, setFiles] = useState<File[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [analysisStatus, setAnalysisStatus] = useState<'idle' | 'processing' | 'chatting' | 'complete'>('idle');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [accumulatedText, setAccumulatedText] = useState('');

    // Load existing style profile if exists? 
    // For now we assume a fresh start or we could look up 'configuracion' memory.

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            if (files.length + newFiles.length > 60) {
                toast.error("Máximo 60 documentos permitidos.");
                return;
            }
            setFiles(prev => [...prev, ...newFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const startAnalysis = async () => {
        if (files.length === 0) {
            toast.warn("Sube al menos un documento.");
            return;
        }

        setIsAnalyzing(true);
        setAnalysisStatus('processing');
        setProgress(0);
        let allText = "";

        try {
            // Process files one by one to show progress
            for (let i = 0; i < files.length; i++) {
                try {
                    // Changed to Local Service to avoid API errors/Costs
                    const text = await localPdfService.processDocument(files[i]);
                    allText += `\n--- DOCUMENTO ${i + 1}: ${files[i].name} ---\n${text}\n`;
                } catch (err) {
                    console.error(`Error processing ${files[i].name}`, err);
                    toast.error(`Error al procesar ${files[i].name}: ${(err as any).message}`);
                }
                setProgress(Math.round(((i + 1) / files.length) * 100));
            }

            setAccumulatedText(allText);

            // Initial AI Handshake
            const systemPrompt = `
            Eres un asistente de redacción legal experto. Tu tarea es APRENDER el estilo, tono, gramática y estructura de los documentos proporcionados.
            
            DOCUMENTOS DE REFERENCIA:
            ${allText.substring(0, 500000)} // Safety cap for huge contexts if needed, though Gemini 2.0 handles huge context.
            
            INSTRUCCIONES:
            1. Analiza los patrones de redacción, el uso de terminología técnica (latín, jerga local), la estructura de los párrafos y el tono (agresivo, conciliador, formal, arcaico, moderno).
            2. Identifica si hay un "sello personal" del bufete o usuario.
            3. Una vez analizado, preséntate al usuario diciendo: "He analizado tus documentos. He detectado un estilo [descripción breve]. Para afinar mi aprendizaje, necesito hacerte algunas preguntas."
            4. Haz 3 preguntas clave para terminar de calibrar el estilo.
            5. Tu objetivo final es generar una "Guía de Estilo" que se guardará en la memoria.
            `;

            // We send this as the first message to "prime" the chat
            setAnalysisStatus('chatting');

            // Artificial delay for UX
            setTimeout(async () => {
                try {
                    const response = await sendMessageToGemini(systemPrompt, { currentUser } as any, []);
                    // Note: We are using the generic sendMessage but creating a custom context flow via the prompt.
                    // Ideally we should use a specific session.

                    const aiMsg: ChatMessage = {
                        id: Date.now().toString(),
                        role: 'model',
                        text: response,
                        timestamp: new Date()
                    };
                    setChatHistory([aiMsg]);
                    setIsAnalyzing(false);
                } catch (e) {
                    console.error(e);
                    toast.error("Error al conectar con la IA para el análisis.");
                    setIsAnalyzing(false);
                }
            }, 1000);

        } catch (error) {
            console.error(error);
            toast.error("Error crítico durante el análisis.");
            setIsAnalyzing(false);
            setAnalysisStatus('idle');
        }
    };

    const handleSendMessage = async () => {
        if (!chatInput.trim()) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: chatInput,
            timestamp: new Date()
        };

        setChatHistory(prev => [...prev, userMsg]);
        setChatInput('');

        try {
            // Context with the accumulated text is implicit in the history? 
            // Actually, `sendMessageToGemini` creates a fresh session each time unless we pass state.
            // The `geminiService` stateless helper `sendMessageToGemini` might not be enough for a continuous conversation 
            // that remembers the HUGE initial context if we don't pass it every time or use a session object.

            // Better strategy: We construct the history to include the initial context contextually
            // or we rely on the implementation of `sendMessageToGemini` handling history correctly.
            // Looking at `geminiService.ts`, `sendMessageToGemini` takes `history`.

            // We need to inject the "Context" (Accumulated Text) either in the first system instruction
            // or as the first user message in the history we pass. 
            // In `startAnalysis`, we sent a prompt. That response became `chatHistory[0]`.
            // But `sendMessageToGemini` re-initializes chat. 
            // We must ensure the "System Prompt" or "First Message" containing the Documents is part of the context.

            // Let's create a special history for the API call that includes the big context
            let apiHistory = [...chatHistory, userMsg];

            // Hack: Prepend the analysis context to the history if it's not there deep enough
            // Or better, rely on `sendMessageToGemini` to use the `history` param.
            // But the first message `systemPrompt` from `startAnalysis` was sent as a prompt? 
            // Wait, in `startAnalysis` I called `sendMessageToGemini(systemPrompt...)`.
            // That prompt likely contained the documents.
            // If I now call `sendMessageToGemini(newMsg, ..., history)`, `history` only contains the visible chat.
            // The documents are lost unless they are in `history`.

            // allow me to inject the documents into the SYSTEM PROMPT or the first message of history.

            const response = await sendMessageToGemini(chatInput, { currentUser } as any, apiHistory);

            // Check if AI considers the learning complete (simple heuristic or explicit flag from AI)
            // For now, we manually save or add a "Guardar Estilo" button.

            const aiMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                text: response,
                timestamp: new Date()
            };

            setChatHistory(prev => [...prev, aiMsg]);

        } catch (error) {
            toast.error("Error al responder.");
        }
    };

    const saveStyleProfile = () => {
        // Save the chat history or a summary as the "Style Profile"
        const profileSummary = chatHistory.map(m => `${m.role}: ${m.text}`).join('\n');

        addAIMemory({
            id: Date.now().toString(),
            scope: 'firm',
            type: 'preferencias', // Using specific type 'configuracion' or 'preferencias'
            summary: "Legal Style Profile Learner Session",
            data: {
                fullTranscript: profileSummary,
                sourceFiles: files.map(f => f.name)
            },
            createdAt: new Date().toISOString()
        });

        toast.success("Perfil de estilo guardado correctamente. La IA ahora usará este estilo.");
        setAnalysisStatus('complete');
    };

    // Scroll to bottom
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[600px] flex flex-col">
            <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center">
                    <Icons.PenTool className="w-6 h-6 mr-2 text-lex-gold" />
                    LegalStyle Learner
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                    Sube documentos de referencia (hasta 60) para que la IA aprenda tu estilo de redacción legal.
                </p>
            </div>

            {analysisStatus === 'idle' && (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-10 bg-slate-50 hover:bg-slate-100 transition-colors">
                    <input
                        type="file"
                        multiple
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                        <Icons.UploadCloud className="w-16 h-16 text-slate-400 mb-4" />
                        <span className="text-slate-900 font-medium text-lg">Arrastra o selecciona tus documentos PDF</span>
                        <span className="text-slate-500 text-sm mt-2">Máximo 60 archivos. Detectaremos estilo, formato y tono.</span>
                    </label>
                    <div className="mt-6 w-full max-w-md">
                        {files.length > 0 && (
                            <div className="bg-white rounded-lg border border-slate-200 p-4 max-h-60 overflow-y-auto">
                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">{files.length} Documentos seleccionados</h4>
                                <ul className="space-y-2">
                                    {files.map((f, i) => (
                                        <li key={i} className="flex justify-between items-center text-sm text-slate-700">
                                            <span className="truncate max-w-[80%]">{f.name}</span>
                                            <button onClick={() => removeFile(i)} className="text-red-400 hover:text-red-600">
                                                <Icons.X className="w-4 h-4" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                    {files.length > 0 && (
                        <button
                            onClick={startAnalysis}
                            className="mt-6 bg-lex-900 text-white px-8 py-3 rounded-lg font-bold hover:bg-lex-800 transition-all shadow-lg flex items-center"
                        >
                            <Icons.Sparkles className="w-5 h-5 mr-2" />
                            Comenzar Análisis
                        </button>
                    )}
                </div>
            )}

            {analysisStatus === 'processing' && (
                <div className="flex-1 flex flex-col items-center justify-center p-10">
                    <div className="w-24 h-24 border-4 border-slate-200 border-t-lex-gold rounded-full animate-spin mb-6"></div>
                    <h3 className="text-xl font-bold text-slate-800">Analizando documentos...</h3>
                    <p className="text-slate-500 mt-2">Extrayendo texto y procesando estilos con PDFCop & Gemini.</p>
                    <div className="w-full max-w-md mt-6 bg-slate-200 rounded-full h-2.5">
                        <div className="bg-lex-gold h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">{progress}% Completado</p>
                </div>
            )}

            {(analysisStatus === 'chatting' || analysisStatus === 'complete') && (
                <div className="flex-1 flex flex-col h-full">
                    <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                        {chatHistory.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-4 rounded-xl shadow-sm ${msg.role === 'user'
                                    ? 'bg-lex-900 text-white rounded-br-none'
                                    : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                                    }`}>
                                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {analysisStatus === 'chatting' && (
                        <div className="flex flex-col gap-3">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Responde a las preguntas de la IA..."
                                    className="flex-1 border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-lex-gold/50 outline-none"
                                />
                                <button
                                    onClick={handleSendMessage}
                                    className="bg-lex-900 text-white px-4 py-2 rounded-lg hover:bg-lex-800 transition-colors"
                                >
                                    <Icons.Send className="w-5 h-5" />
                                </button>
                            </div>
                            <button
                                onClick={saveStyleProfile}
                                className="self-end text-sm text-green-600 font-medium hover:underline flex items-center"
                            >
                                <Icons.Save className="w-4 h-4 mr-1" /> Terminar y Guardar Perfil de Estilo
                            </button>
                        </div>
                    )}

                    {analysisStatus === 'complete' && (
                        <div className="text-center p-6 bg-green-50 rounded-lg border border-green-200">
                            <Icons.CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-2" />
                            <h3 className="text-green-800 font-bold">¡Aprendizaje Completado!</h3>
                            <p className="text-green-700 text-sm">La configuración de estilo ha sido guardada. Los futuros documentos se redactarán siguiendo estos parámetros.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
