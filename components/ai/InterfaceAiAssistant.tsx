

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { View } from '../../types';
import * as Icons from '../Icons';
import { PraxisLogo } from '../Logo';
import { sendMessageToGemini } from '../../services/geminiService';
import { useNavigate } from 'react-router-dom';

interface AssistantProps {
    onNavigate?: (view: View) => void;
}

// Speech Recognition Types (since they are not standard in all TS envs)
declare global {
    interface Window {
        webkitSpeechRecognition: any;
        SpeechRecognition: any;
    }
}

const InterfaceAiAssistant: React.FC<AssistantProps> = ({ onNavigate }) => {
    const { currentUser } = useApp();
    const navigate = useNavigate();

    // States
    const [isOpen, setIsOpen] = useState(false);
    const [isLiveMode, setIsLiveMode] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [aiResponse, setAiResponse] = useState("Hola, soy tu asistente jurídico. ¿En qué puedo ayudarte hoy?");

    // Refs for speech engine
    const recognitionRef = useRef<any>(null);
    const synthesisRef = useRef<SpeechSynthesis>(window.speechSynthesis);
    const silenceTimerRef = useRef<any>(null);

    // Initialize Speech Recognition
    useEffect(() => {
        if (!('webkitSpeechRecognition' in window)) {
            console.warn("Web Speech API not supported in this browser.");
            return;
        }

        const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.continuous = true; // We want continuous for "Live" mode
        recognition.interimResults = true;
        recognition.lang = 'es-ES';

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onend = () => {
            // Auto restart if in Live Mode and not currently speaking
            if (isLiveMode && !isSpeaking) {
                try {
                    recognition.start();
                } catch (e) { /* might already be started */ }
            } else {
                setIsListening(false);
            }
        };

        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }

            if (finalTranscript) {
                setTranscript(finalTranscript);
                handleUserVoiceInput(finalTranscript);
            }
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, [isLiveMode, isSpeaking]);

    // Cleanup navigation listener if needed (handled in Layout, but we can trigger it)

    const handleUserVoiceInput = async (text: string) => {
        // Stop listening temporarily while processing/speaking to avoid hearing itself
        if (recognitionRef.current) recognitionRef.current.stop();

        console.log("User said:", text);

        // 1. Check for Navigation Commands (Simple Regex)
        if (text.toLowerCase().includes("ir a") || text.toLowerCase().includes("navegar a") || text.toLowerCase().includes("abre")) {
            const dest = mapVoiceToRoute(text);
            if (dest) {
                speak(`Navegando a ${dest.label}`);
                navigate(dest.path);
                // Resume listening after action
                setTimeout(() => { if (isLiveMode) recognitionRef.current.start(); }, 2000);
                return;
            }
        }

        // 2. Query Gemini for General Assistance
        try {
            // Using a simple context for now
            const prompt = `Eres un asistente de voz para una plataforma legal llamada Praxis Lex. 
            El usuario dijo: "${text}". 
            Responde de manera concisa, profesional y útil (máximo 2 oraciones) para ser sintetizado por voz.`;

            // Mocking currentUser for service call if needed, or pass null if service handles it
            const responseText = await sendMessageToGemini(prompt, { currentUser } as any, []);

            setAiResponse(responseText);
            speak(responseText);

        } catch (error) {
            speak("Lo siento, hubo un error al procesar tu solicitud.");
        }
    };

    const mapVoiceToRoute = (text: string): { path: string, label: string } | null => {
        const t = text.toLowerCase();
        if (t.includes("casos") || t.includes("expedientes")) return { path: '/cases', label: 'Gestión de Casos' };
        if (t.includes("clientes")) return { path: '/clients', label: 'Clientes' };
        if (t.includes("calendario") || t.includes("agenda")) return { path: '/calendar', label: 'Calendario' };
        if (t.includes("documentos")) return { path: '/documents', label: 'Gestor Documental' };
        if (t.includes("inicio") || t.includes("dashboard")) return { path: '/dashboard', label: 'Inicio' };
        if (t.includes("chat") || t.includes("asistente")) return { path: '/chat', label: 'Chat IA' };
        if (t.includes("perfil")) return { path: '/profile', label: 'Perfil' };
        return null;
    };

    const speak = (text: string) => {
        if (synthesisRef.current.speaking) {
            synthesisRef.current.cancel();
        }

        setIsSpeaking(true);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-ES';
        utterance.rate = 1.0;

        utterance.onend = () => {
            setIsSpeaking(false);
            // Resume listening after speaking if in Live Mode
            if (isLiveMode && recognitionRef.current) {
                try {
                    recognitionRef.current.start();
                } catch (e) { }
            }
        };

        synthesisRef.current.speak(utterance);
    };

    const toggleLiveMode = () => {
        const newMode = !isLiveMode;
        setIsLiveMode(newMode);
        setIsOpen(newMode); // Open dialog when live mode starts

        if (newMode) {
            speak("Escuchando. ¿En qué puedo ayudarte?");
            try {
                recognitionRef.current.start();
            } catch (e) { }
        } else {
            synthesisRef.current.cancel();
            if (recognitionRef.current) recognitionRef.current.stop();
            setIsSpeaking(false);
            setIsListening(false);
        }
    };

    if (!currentUser) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
            {/* Chat Bubble Interface (Visible only when 'Open' or 'Live') */}
            <div className={`transition-all duration-300 transform pointer-events-auto ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
                <div className={`bg-white/90 backdrop-blur-md border border-white/50 shadow-2xl rounded-2xl p-6 mb-4 w-80 relative overflow-hidden ${isLiveMode ? 'ring-2 ring-lex-gold/50' : ''}`}>

                    {/* Live Mode Visualizer */}
                    {isLiveMode && (
                        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-10 pointer-events-none">
                            <div className={`w-32 h-32 rounded-full blur-xl transition-all duration-500 ${isListening ? 'bg-green-400 animate-pulse' : isSpeaking ? 'bg-blue-400 animate-pulse' : 'bg-slate-300'}`}></div>
                        </div>
                    )}

                    <button
                        onClick={() => { setIsOpen(false); setIsLiveMode(false); }}
                        className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 z-10"
                    >
                        <Icons.X className="w-4 h-4" />
                    </button>

                    <div className="relative z-10">
                        {/* Header */}
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isLiveMode ? 'bg-gradient-to-br from-lex-gold to-yellow-600' : 'bg-lex-900'}`}>
                                <Icons.Mic className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h4 className="font-serif font-bold text-slate-800">Praxis Assistant</h4>
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                    {isLiveMode ? (
                                        <>
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                            En vivo
                                        </>
                                    ) : 'IA Lista'}
                                </span>
                            </div>
                        </div>

                        {/* Transcript Area */}
                        <div className="space-y-3 min-h-[60px] max-h-[150px] overflow-y-auto mb-2 text-sm">
                            {transcript && (
                                <div className="text-right text-slate-600 italic">
                                    "{transcript}"
                                </div>
                            )}
                            <div className="text-left text-slate-800 font-medium">
                                {aiResponse}
                            </div>
                        </div>

                        {/* Controls */}
                        {!isLiveMode && (
                            <button
                                onClick={toggleLiveMode}
                                className="w-full mt-2 bg-lex-900 text-white rounded-lg py-2 text-sm font-medium hover:bg-lex-800 transition-colors flex items-center justify-center gap-2"
                            >
                                <Icons.Mic className="w-4 h-4" /> Activar Modo Conversación
                            </button>
                        )}
                        {isLiveMode && (
                            <div className="w-full mt-2 flex justify-center">
                                <div className="flex gap-1 h-4 items-center">
                                    {/* Audio Visualizer Bars Mock */}
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div key={i} className={`w-1 bg-lex-gold rounded-full transition-all duration-100 ${isSpeaking ? `h-${Math.floor(Math.random() * 4) + 2}` : 'h-1'}`} style={{ animationDelay: `${i * 0.1}ms` }}></div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Floating Action Button (Always Visible) */}
            <button
                onClick={toggleLiveMode}
                className={`w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 pointer-events-auto border-4 ${isOpen ? 'bg-lex-gold border-white scale-0' : 'bg-lex-900 border-lex-gold hover:scale-110'}`}
                title="Hablar con AI"
            >
                <Icons.Mic className="w-8 h-8 text-white" />
            </button>
        </div>
    );
};

export default InterfaceAiAssistant;