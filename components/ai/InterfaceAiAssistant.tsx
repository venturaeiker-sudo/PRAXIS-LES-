

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { View } from '../../types';
import * as Icons from '../Icons';
import { PraxisLogo } from '../Logo';

interface AssistantProps {
    onNavigate?: (view: View) => void;
}

const InterfaceAiAssistant: React.FC<AssistantProps> = ({ onNavigate }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("Hola, soy tu guía. ¿Necesitas ayuda con la plataforma?");
    const { currentUser, startTutorial, completeTutorial } = useApp();

    useEffect(() => {
        // Contextual Help Logic mock
        if (!currentUser) return;
        if (!currentUser.onboardingCompleted) {
            setMessage(`¡Bienvenido ${currentUser.fullName}! Veo que eres nuevo. ¿Quieres que te muestre cómo crear tu primer caso?`);
            setIsOpen(true);
        }
    }, [currentUser]);

    const handleYes = () => {
        if (onNavigate) {
            onNavigate(View.CASES);
            startTutorial(); // Sets global tutorial state to true
            setIsOpen(false);
        }
    };

    const handleNo = () => {
        completeTutorial(); // Marks onboarding as done so it doesn't show again
        setIsOpen(false);
    };

    if (!currentUser) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {isOpen && (
                <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl p-4 mb-4 w-72 animate-fadeIn relative">
                    <button 
                        onClick={() => setIsOpen(false)}
                        className="absolute top-2 right-2 text-slate-400 hover:text-slate-600"
                    >
                        <Icons.X className="w-4 h-4" />
                    </button>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-lex-900 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                            <PraxisLogo className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-700 leading-relaxed font-medium">{message}</p>
                            <div className="mt-3 flex gap-2">
                                <button 
                                    onClick={handleYes}
                                    className="text-xs bg-lex-gold text-white px-3 py-1.5 rounded-full hover:bg-yellow-600 transition-colors shadow-sm"
                                >
                                    Sí, muéstrame
                                </button>
                                <button 
                                    onClick={handleNo}
                                    className="text-xs text-slate-500 hover:text-slate-800 px-2"
                                >
                                    Ahora no
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 bg-lex-900 hover:bg-lex-800 text-white rounded-full shadow-xl flex items-center justify-center transition-transform hover:scale-110 border-2 border-lex-gold"
            >
                <Icons.Sparkles className="w-6 h-6" />
            </button>
        </div>
    );
};

export default InterfaceAiAssistant;