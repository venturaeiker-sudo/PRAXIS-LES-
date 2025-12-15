import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { useVoice } from '@/hooks/useVoice';
import { sendMessageToGemini } from '@/services/geminiService';
import { toast } from 'react-toastify';

// --- TOOLS DEFINITION ---
// We will define the tools schema here for Gemini
const TOOLS_SCHEMA = [
    {
        name: "create_client",
        description: "Creates a new client in the database. Use this when the user asks to 'create', 'add', or 'register' a new client.",
        parameters: {
            type: "object",
            properties: {
                name: { type: "string", description: "The full name of the client" },
                email: { type: "string", description: "Email address of the client" },
                phone: { type: "string", description: "Phone number" },
                type: { type: "string", enum: ["Individual", "Company"], description: "Type of client" }
            },
            required: ["name"]
        }
    },
    {
        name: "create_case",
        description: "Creates a new legal case. Use when user wants to open a new file or starting a case.",
        parameters: {
            type: "object",
            properties: {
                title: { type: "string", description: "Title or reference name of the case" },
                client_name: { type: "string", description: "Name of the existing client to link this case to" },
                description: { type: "string", description: "Brief description of the matter" }
            },
            required: ["title"]
        }
    },
    {
        name: "navigate_to",
        description: "Navigates the user to a specific section of the app.",
        parameters: {
            type: "object",
            properties: {
                section: {
                    type: "string",
                    enum: ["dashboard", "clients", "cases", "calendar", "documents", "invoices"],
                    description: "The destination section"
                }
            },
            required: ["section"]
        }
    },
    {
        name: "check_upcoming_expertises",
        description: "Checks for any scheduled expertises (pericias) in the near future.",
        parameters: {
            type: "object",
            properties: {},
            required: []
        }
    }
];

interface AgentContextType {
    isAgentActive: boolean;
    isListening: boolean;
    isProcessing: boolean;
    lastTranscript: string;
    agentResponse: string | null;
    toggleAgent: () => void;
    toggleListening: () => void;
    sendMessage: (text: string) => Promise<void>;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export const AgentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const app = useApp();
    const [isAgentActive, setIsAgentActive] = useState(false); // UI Visibility
    const { isListening, startListening, stopListening, available: voiceAvailable } = useVoice({
        onResult: (text, isFinal) => {
            setLastTranscript(text);
            if (isFinal) {
                handleUserMessage(text);
            }
        },
        onEnd: () => {
            // Optional: Auto-restart if we want 'always on' mode, but simpler to stop for now
        }
    });

    const [isProcessing, setIsProcessing] = useState(false);
    const [lastTranscript, setLastTranscript] = useState("");
    const [agentResponse, setAgentResponse] = useState<string | null>(null);

    // --- FUNCTION EXECUTION REGISTRY ---
    const executeFunction = async (functionName: string, args: any): Promise<string> => {
        console.log(`[AGENT] Executing tool: ${functionName}`, args);

        try {
            switch (functionName) {
                case 'create_client':
                    await app.addClient({
                        id: crypto.randomUUID(),
                        name: args.name,
                        email: args.email || '',
                        status: 'Active',
                        type: args.type || 'Individual',
                        phone: args.phone || '',
                        createdAt: new Date().toISOString(),
                        ...args
                    } as any);
                    return `Client ${args.name} created successfully.`;

                case 'create_case':
                    // Find client ID first (simple lookup)
                    const client = app.clients.find(c => c.name.toLowerCase().includes(args.client_name?.toLowerCase()));
                    if (!client && args.client_name) return `Error: Client '${args.client_name}' not found. Please create the client first.`;

                    await app.addCase({
                        id: crypto.randomUUID(),
                        title: args.title,
                        clientId: client ? client.id : 'unknown',
                        description: args.description || '',
                        status: 'Open',
                        stage: 'Initial',
                        updatedAt: new Date().toISOString(),
                        createdAt: new Date().toISOString(),
                        // Defaults
                    } as any);
                    return `Case '${args.title}' created successfully.`;

                case 'navigate_to':
                    // We can't actually navigate from here easily without router, 
                    // but we can dispatch a custom event or set state that the UI listens to.
                    // For now, let's just use window.location as a fallback or return a success message 
                    // that the UI component can act upon if it had access to navigate.
                    // BETTER: Expose a navigation handler in AppContext or generic event.
                    window.dispatchEvent(new CustomEvent('agent-navigate', { detail: args.section }));
                    return `Navigating to ${args.section}...`;

                case 'check_upcoming_expertises':
                    const upcoming = app.events?.filter(e => e.type === 'Expertise' && new Date(e.date) > new Date()) || [];
                    if (upcoming.length === 0) return "No upcoming expertises found.";
                    return `Found ${upcoming.length} upcoming expertises: ${upcoming.map(e => `${e.title} on ${e.date}`).join(", ")}.`;

                default:
                    return `Function ${functionName} not found.`;
            }
        } catch (err: any) {
            console.error("Function Execution Error", err);
            return `Error executing ${functionName}: ${err.message}`;
        }
    };

    const [history, setHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);

    const handleUserMessage = async (text: string) => {
        if (!text.trim()) return;
        setIsProcessing(true);
        // Stop listening while processing to avoid hearing self
        if (isListening) stopListening();

        try {
            // Add user message to history
            const newHistory = [...history, { role: 'user' as const, text }];
            setHistory(newHistory);

            // 1. Send to Gemini with Tools Schema (We need to update geminiService to accept tools/schema injection)
            // For now, assuming we send a system prompt that encourages JSON output for tools if we haven't updated the service fully yet.
            // BUT, to do it right, we will update sendMessageToGemini to support function definitions.

            // Let's assume sendMessageToGemini handles the tool definition internally or we pass it.
            // Since we can't easily change the hook signature without breaking things, let's look at `geminiService` first.
            // I'll assume for this step we effectively "inject" the tool prompt instruction or pass it if I modify the service.

            // Temporary Strategy: Tool-Use Prompting (since official Function Calling API via generic library might vary)
            // We append the tools schema to the system prompt or message.

            const toolSystemPrompt = `
            You are an AI Assistant with ACCESS TO TOOLS.
            If the user asks to do something supported by these tools, you MUST respond with a JSON object in this format:
            { "tool": "tool_name", "args": { ... } }

            Available Tools:
            ${JSON.stringify(TOOLS_SCHEMA, null, 2)}

            If no tool is needed, just respond normally in text.
            `;

            const fullMessage = `${toolSystemPrompt}\nUser: ${text}`;
            // Pass history to service
            const response = await sendMessageToGemini(fullMessage, app, newHistory);

            // 2. Parse Response
            let finalResponse = response;

            try {
                // Try to find JSON block
                const jsonMatch = response.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const data = JSON.parse(jsonMatch[0]);
                    if (data.tool && data.args) {
                        toast.info(`Ejecutando: ${data.tool}...`);
                        const toolResult = await executeFunction(data.tool, data.args);

                        // 3. Feed result back to AI
                        const followUp = await sendMessageToGemini(`Create a natural response based on: ${toolResult}`, app, newHistory);
                        finalResponse = followUp;
                    }
                }
            } catch (e) {
                // Not JSON or failed to parse, treat as normal text
            }

            setAgentResponse(finalResponse);
            // Add model response to history
            setHistory(prev => [...prev, { role: 'model', text: finalResponse }]);

            // Speak response (TTS)
            // We need access to 'speak' from useVoice hook here, but useVoice returns it.
            // We should use the synthRef from a "global" useVoice.
            // To simplify, let's just re-use the speak function from the hook we initialized.
            // Note: useVoice speaks using window.speechSynthesis. 
            // We need to implement a 'speak' exposed by useVoice or just raw JS here if the hook doesn't expose it well enough or if we want to separate IO.
            // The current useVoice does expose 'speak'.

            // Re-instantiate a dedicated speaker or use the one from hook if accessible. 
            // The hook 'speak' function is available.
            // ISSUE: 'speak' is returned by useVoice, but I didn't destructure it above. 
            // Let's fix that.

        } catch (err) {
            console.error("Agent Error", err);
            setAgentResponse("Lo siento, hubo un error.");
        } finally {
            setIsProcessing(false);
        }
    };

    // We need to capture 'speak' from useVoice
    const voice = useVoice({
        onResult: (text, isFinal) => {
            setLastTranscript(text);
            if (isFinal) handleUserMessage(text);
        }
    });

    // Re-assign proper control
    const toggleListening = () => {
        if (voice.isListening) voice.stopListening();
        else voice.startListening();
    };

    const speakResponse = (text: string) => {
        voice.speak(text);
    };

    // React to agentResponse changes to speak it
    useEffect(() => {
        if (agentResponse && !isProcessing) {
            speakResponse(agentResponse);
        }
    }, [agentResponse, isProcessing]);

    const toggleAgent = () => setIsAgentActive(!isAgentActive);

    const sendMessage = async (text: string) => {
        return handleUserMessage(text);
    };

    return (
        <AgentContext.Provider value={{
            isAgentActive,
            isListening: voice.isListening,
            isProcessing,
            lastTranscript,
            agentResponse,
            toggleAgent,
            toggleListening,
            sendMessage
        }}>
            {children}
        </AgentContext.Provider>
    );
};

export const useAgent = () => {
    const context = useContext(AgentContext);
    if (!context) throw new Error("useAgent must be used within AgentProvider");
    return context;
};
