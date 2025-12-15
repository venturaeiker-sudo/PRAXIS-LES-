import { GoogleGenAI, Chat, GenerateContentResponse, LiveServerMessage, Modality, Type } from "@google/genai";
import { AppState, AIMemoryItem, ChatMessage, AppContextType } from "../types";
import { PRAXIS_LEX_DOCUMENT_IA_SYSTEM_PROMPT, PRAXIS_LEX_PROFESIONALES_IA_SYSTEM_PROMPT, PRAXIS_LEX_GENERAL_PERSONA_PROMPT } from "./prompts";

// Helper to get fresh instance with current API Key
const getAI = () => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        console.warn("API Key not found in environment variables");
    }
    return new GoogleGenAI({ apiKey: apiKey || '' });
};

// Helper: Robust Data URL Parsing
const parseDataUrl = (dataUrl: string): { mimeType: string, base64: string } => {
    try {
        if (!dataUrl || typeof dataUrl !== 'string') throw new Error("Invalid data URL");

        let mimeType = 'application/octet-stream';
        let base64 = dataUrl;

        if (dataUrl.includes('data:') && dataUrl.includes(',')) {
            const commaIdx = dataUrl.indexOf(',');
            const metadata = dataUrl.substring(0, commaIdx);
            base64 = dataUrl.substring(commaIdx + 1);

            const mimeMatch = metadata.match(/data:([^;]+)/);
            if (mimeMatch && mimeMatch[1]) {
                mimeType = mimeMatch[1];
            }
        }

        // Clean whitespace
        base64 = base64.replace(/\s/g, '');

        if (!base64) throw new Error("Empty base64 data");

        return { mimeType, base64 };
    } catch (e) {
        console.error("Base64 Parsing Error:", e);
        // Return safe default or throw depending on strictness needed. 
        // For now, allow upstream to fail on empty data if needed, or provide fallback.
        return { mimeType: 'application/octet-stream', base64: '' };
    }
};

// --- TOOL DEFINITIONS ---
const tools = [
    {
        functionDeclarations: [
            {
                name: "create_case",
                description: "Creates a new legal case in the database. Use this when the user explicitly asks to open, create, or register a new case.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING, description: "Title of the case (e.g., 'Divorcio Perez-Gomez')" },
                        client_name: { type: Type.STRING, description: "Name of the existing client associated with this case" },
                        description: { type: Type.STRING, description: "Brief description of the case matter" },
                        type: { type: Type.STRING, description: "Type of case: 'Civil', 'Penal', 'Laboral', 'Comercial', etc." },
                        status: { type: Type.STRING, description: "Initial status (default: 'Abierto')" }
                    },
                    required: ["title", "client_name", "type"]
                }
            },
            {
                name: "create_client",
                description: "Registers a new client in the database. Use this when the user wants to add a new person or company.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING, description: "Full name of the client" },
                        email: { type: Type.STRING, description: "Email address" },
                        phone: { type: Type.STRING, description: "Phone number" },
                        type: { type: Type.STRING, description: "'Persona Física' or 'Empresa'" }
                    },
                    required: ["name", "type"]
                }
            },
            {
                name: "create_event",
                description: "Schedules a new event (hearing, meeting, deadline).",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING, description: "Title of the event" },
                        date: { type: Type.STRING, description: "Date and time in ISO format (YYYY-MM-DDTHH:mm:ss)" },
                        type: { type: Type.STRING, description: "'Hearing', 'Deadline', 'Meeting', or 'Expertise'" },
                        description: { type: Type.STRING, description: "Details about the event" }
                    },
                    required: ["title", "date", "type"]
                }
            }
        ]
    }
];

// --- CONTEXT INJECTION (UNIFIED DATABASE VIEW) ---
const createSystemInstruction = (context: Partial<AppContextType>) => {
    const contextPayload = {
        current_lawyer: context.currentUser ? {
            name: context.currentUser.fullName,
            role: context.currentUser.role
        } : "Unknown Lawyer",
        firm_info: context.firmProfile,
        active_case: context.cases?.find(c => c.id === context.navToCaseId) || "No active case selected",
        recent_documents: context.documents?.slice(-5).map(d => ({ title: d.title, type: d.type, status: d.status })) || [],
        upcoming_expertises: context.events?.filter(e => e.type === 'Expertise' && new Date(e.date) > new Date()).slice(0, 5).map(e => ({ title: e.title, date: e.date, description: e.description })) || [],
        client_database_summary: context.clients?.map(c => ({ name: c.name, id: c.id, type: c.type })).slice(0, 20) || []
    };

    return `
${PRAXIS_LEX_GENERAL_PERSONA_PROMPT}

[SISTEMA: BASE DE DATOS EN VIVO]
Acceso de lectura a los registros del despacho:
\`\`\`json
${JSON.stringify(contextPayload, null, 2)}
\`\`\`

INSTRUCCIONES DE INTEGRACIÓN:
1. Usa 'firm_info' para encabezados de documentos.
2. Usa 'active_case' para rellenar automáticamente demandante/demandado si coincide.
3. Si el usuario pide editar un documento reciente, refiérete a 'recent_documents'.
4. Si el usuario pregunta por pericias o expertos, revisa 'upcoming_expertises'.
`;
};

export const getChatSession = (contextData: Partial<AppContextType>, history: ChatMessage[] = []): Chat => {
    const ai = getAI();
    const systemInstruction = contextData ? createSystemInstruction(contextData) : PRAXIS_LEX_GENERAL_PERSONA_PROMPT;

    const geminiHistory = history.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text }]
    }));

    return ai.chats.create({
        model: "gemini-2.0-flash-exp",
        config: {
            systemInstruction: systemInstruction,
            maxOutputTokens: 8192,
            temperature: 0.3,
            tools: tools // Custom tools
        },
        history: geminiHistory as any
    });
};

export const sendMessageToGemini = async (message: string, contextData: Partial<AppContextType>, history: ChatMessage[] = []): Promise<string> => {
    try {
        const chat = getChatSession(contextData, history);
        const result: GenerateContentResponse = await chat.sendMessage({ message });
        if (!result.text) throw new Error("La IA no devolvió respuesta (Empty Response)");
        return result.text;
    } catch (error: any) {
        console.error("Gemini API Error in sendMessageToGemini:", error);
        throw new Error(error.message || "Error desconocido al conectar con Gemini AI");
    }
};

export const sendMessageStreamToGemini = async function* (message: string, contextData: Partial<AppContextType>, history: ChatMessage[] = []) {
    console.log("GeminiService: Starting stream request...");
    const chat = getChatSession(contextData, history);

    try {
        let result = await chat.sendMessageStream({ message });

        // Loop for handling tool calls (recursion/iteration)
        while (true) {
            let toolCalls = [];
            let fullText = "";

            for await (const chunk of result) {
                const text = chunk.text;
                if (text) {
                    fullText += text;
                    yield { text };
                }

                // Collect tool calls
                const calls = chunk.functionCalls;
                if (calls && calls.length > 0) {
                    toolCalls.push(...calls);
                }
            }

            if (toolCalls.length > 0) {
                console.log("GeminiService: Executing Tool Calls", toolCalls);

                // Execute tools
                const toolResponses = await Promise.all(toolCalls.map(async (call) => {
                    const name = call.name;
                    const args = call.args;
                    let response = { result: "Function execution failed" };

                    try {
                        if (name === 'create_case' && contextData.addCase) {
                            // Find client ID if provided by name
                            const client = contextData.clients?.find(c => c.name.toLowerCase().includes((args as any).client_name?.toLowerCase()));
                            const clientId = client ? client.id : 'unknown';

                            await contextData.addCase({
                                id: Date.now().toString(),
                                title: (args as any).title,
                                clientId: clientId,
                                clientName: (args as any).client_name,
                                type: (args as any).type,
                                description: (args as any).description || "",
                                status: (args as any).status || "Abierto",
                                createdAt: new Date().toISOString()
                            } as any);
                            response = { result: `Success: Case "${(args as any).title}" created.` };
                        }
                        else if (name === 'create_client' && contextData.addClient) {
                            await contextData.addClient({
                                id: Date.now().toString(),
                                name: (args as any).name,
                                type: (args as any).type || 'Persona Física',
                                email: (args as any).email || "",
                                phone: (args as any).phone || "",
                                status: 'Active'
                            } as any);
                            response = { result: `Success: Client "${(args as any).name}" registered.` };
                        }
                        else if (name === 'create_event' && contextData.addEvent) {
                            await contextData.addEvent({
                                id: Date.now().toString(),
                                title: (args as any).title,
                                date: (args as any).date,
                                type: (args as any).type,
                                description: (args as any).description || ""
                            } as any);
                            response = { result: `Success: Event "${(args as any).title}" scheduled.` };
                        }
                        else {
                            response = { result: `Error: Function ${name} not found or permission denied.` };
                        }
                    } catch (err: any) {
                        response = { result: `Error executing ${name}: ${err.message}` };
                    }

                    return {
                        name: name,
                        response: response
                    };
                }));

                // Send tool responses back to model
                result = await chat.sendMessageStream(toolResponses as any);
            } else {
                // No more tool calls, we are done
                break;
            }
        }

    } catch (e) {
        console.error("GeminiService: Stream Error", e);
        throw e;
    }
};

// Document Generation (Unified with Chat Context)
export const generateLegalDocumentWithHistory = async (
    userPrompt: string,
    contextData: Partial<AppContextType>,
    history: { role: 'user' | 'model', text: string }[],
    files: { base64: string, mimeType: string }[] = []
): Promise<string> => {
    const ai = getAI();

    // Combine base persona + specific document instructions
    const baseInstruction = createSystemInstruction(contextData);
    const fullSystemPrompt = `${baseInstruction}\n\n${PRAXIS_LEX_DOCUMENT_IA_SYSTEM_PROMPT}`;

    const contents: any[] = [];

    // Replay history
    history.forEach(msg => {
        contents.push({
            role: msg.role,
            parts: [{ text: msg.text }]
        });
    });

    const currentParts: any[] = [];
    files.forEach(f => {
        const { mimeType, base64 } = parseDataUrl(f.base64);
        const finalMime = (mimeType && mimeType !== 'image/png') ? mimeType : (f.mimeType || 'application/pdf');
        currentParts.push({
            inlineData: {
                mimeType: finalMime,
                data: base64
            }
        });
    });
    currentParts.push({ text: userPrompt });
    contents.push({ role: "user", parts: currentParts });

    const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: contents,
        config: {
            systemInstruction: fullSystemPrompt,
            maxOutputTokens: 8192, // Critical for full document generation
            temperature: 0.2 // Very precise
        }
    });

    if (!response.text) {
        throw new Error("La generación del documento falló (Respuesta vacía del modelo).");
    }

    return response.text;
};

// ... (Rest of exports remain consistent)
export const parseProfessionalData = async (rawText: string): Promise<any> => {
    const ai = getAI();
    const response = await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: [{ role: "user", parts: [{ text: `Analiza: "${rawText}"` }] }],
        config: {
            systemInstruction: PRAXIS_LEX_PROFESIONALES_IA_SYSTEM_PROMPT,
            responseMimeType: "application/json"
        }
    });
    try { return JSON.parse(response.text || "{}"); } catch (e) { return null; }
};

export const analyzeMultipleFilesWithGemini = async (files: any[], prompt: string, contextData?: Partial<AppContextType>): Promise<string> => {
    const ai = getAI();
    const systemInstruction = contextData ? createSystemInstruction(contextData) : "";
    const parts: any[] = [];
    files.forEach(f => {
        const { mimeType, base64 } = parseDataUrl(f.base64);
        parts.push({ inlineData: { mimeType: mimeType || 'application/pdf', data: base64 } });
    });
    parts.push({ text: `${systemInstruction}\n\nINSTRUCCIÓN DE ANÁLISIS: ${prompt}` });
    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: { parts: parts },
        config: { maxOutputTokens: 8192 }
    });
    return response.text || '';
};

export const connectToLiveAPI = async (contextData: Partial<AppContextType>, callbacks: any) => {
    const ai = getAI();
    const systemPrompt = createSystemInstruction(contextData);
    return await ai.live.connect({
        model: 'gemini-2.0-flash-exp',
        callbacks: callbacks,
        config: {
            systemInstruction: {
                parts: [{
                    text: `${systemPrompt}
                    
                    IMPORTANT: 
                    1. When the session starts, you MUST Speak FIRST.
                    2. Your FIRST message MUST be exactly: "Hola, ¿en qué puedo ayudarte hoy?".
                    3. Do not wait for the user to speak first. Initialize the conversation with this greeting.`
                }]
            },
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
            responseModalities: [Modality.AUDIO],
        }
    });
};

export const generateImageWithGemini = async (prompt: string, size: '1K' | '2K' | '4K'): Promise<string | null> => {
    return null; // Disabled as per requirement to focus on Legal Text
};

export const resetChatSession = () => { };
