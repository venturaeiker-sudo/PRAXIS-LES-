import React, { useEffect, useState } from 'react';
import { useAgent } from '../context/AgentContext';
import { useLiveVoice } from '../hooks/useLiveVoice';
import * as Icons from './Icons';

export const OmnipresentAgent: React.FC = () => {
    const { isAgentActive, toggleAgent, lastTranscript: agentTranscript, agentResponse: contextResponse } = useAgent();
    // Using new Live Voice hook
    const { state: voiceState, volumeLevel, startSession, disconnect } = useLiveVoice();

    // Derived states for UI compatibility
    const isLiveActive = voiceState !== 'idle';
    const isListening = voiceState === 'listening';
    const isSpeaking = voiceState === 'speaking';
    const isConnecting = voiceState === 'connecting';

    // Local state for expanded/collapsed view
    const [isExpanded, setIsExpanded] = useState(false);

    // Auto-expand when active
    useEffect(() => {
        if (isLiveActive) {
            setIsExpanded(true);
        }
    }, [isLiveActive]);

    const handleMicClick = () => {
        if (isLiveActive) {
            disconnect();
        } else {
            startSession();
        }
    };

    if (!isAgentActive) {
        // Minimal Trigger Button (Bottom Right)
        return (
            <button
                onClick={toggleAgent}
                className="fixed bottom-6 right-6 w-14 h-14 bg-lex-900 rounded-full shadow-2xl border border-lex-gold/30 flex items-center justify-center z-[100] hover:scale-110 transition-transform group"
            >
                <div className="absolute inset-0 bg-lex-gold/20 rounded-full animate-ping opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Icons.Bot className="w-8 h-8 text-lex-gold" />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end space-y-4">

            {/* Transcript / Status Bubble */}
            {isExpanded && (
                <div className="bg-black/80 backdrop-blur-md border border-slate-700 p-4 rounded-2xl shadow-2xl max-w-xs mb-2 transition-all animate-slideUp">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-2 border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-lex-gold tracking-widest uppercase">PRAXIS CORE (LIVE)</span>
                        <div className="flex space-x-1">
                            <button onClick={() => setIsExpanded(false)} className="text-slate-400 hover:text-white"><Icons.Minus className="w-4 h-4" /></button>
                            <button onClick={toggleAgent} className="text-slate-400 hover:text-white"><Icons.X className="w-4 h-4" /></button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="min-h-[60px]">
                        {voiceState === 'connecting' ? (
                            <div className="flex items-center space-x-2 text-lex-gold">
                                <Icons.Cpu className="w-4 h-4 animate-spin" />
                                <span>Conectando con Neural Core...</span>
                            </div>
                        ) : voiceState === 'listening' ? (
                            <p className="text-cyan-400 italic">Escuchando... {Math.round(volumeLevel * 100)}%</p>
                        ) : voiceState === 'speaking' ? (
                            <div className="flex items-center space-x-2 text-green-400">
                                <Icons.Volume2 className="w-4 h-4 animate-pulse" />
                                <span>Respondiendo...</span>
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm">Presiona el micrófono para hablar.</p>
                        )}
                    </div>
                </div>
            )}

            {/* The ORB Control */}
            <div className="relative">
                {/* Rings Animation */}
                {isListening && (
                    <>
                        <div className="absolute inset-0 border-4 border-cyan-500/30 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
                        <div className="absolute -inset-2 border border-cyan-500/10 rounded-full animate-pulse"></div>
                    </>
                )}

                {isSpeaking && (
                    <div className="absolute inset-0 border-4 border-green-500/50 rounded-full animate-pulse"></div>
                )}

                {isConnecting && (
                    <div className="absolute inset-0 border-t-4 border-lex-gold rounded-full animate-spin"></div>
                )}

                <button
                    onClick={handleMicClick}
                    className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all border-4 relative overflow-hidden ${isLiveActive ? 'bg-black border-cyan-400 scale-110' :
                        'bg-lex-900 border-slate-700 hover:border-lex-gold'
                        }`}
                >
                    {/* Core "Eye" */}
                    <div className={`w-full h-full absolute inset-0 bg-gradient-to-br transition-opacity ${isListening ? 'from-cyan-900 to-black opacity-80' :
                        isSpeaking ? 'from-green-900 to-black opacity-80' :
                            'from-slate-800 to-black'
                        }`}></div>

                    {/* Icon / Visual */}
                    <div className="relative z-10">
                        {isListening ? (
                            <div className="w-8 h-1 bg-cyan-400 rounded-full animate-[wave_1s_ease-in-out_infinite]" style={{ transform: `scaleX(${1 + volumeLevel * 5})` }}></div>
                        ) : isSpeaking ? (
                            <Icons.Volume2 className="w-8 h-8 text-green-400 animate-pulse" />
                        ) : (
                            <Icons.Mic className="w-6 h-6 text-slate-400 group-hover:text-white" />
                        )}
                    </div>
                </button>
            </div>
        </div>
    );
};
