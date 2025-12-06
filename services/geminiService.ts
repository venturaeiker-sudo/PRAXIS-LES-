
import { GoogleGenAI, Chat, GenerateContentResponse, LiveServerMessage, Modality } from "@google/genai";
import { AppState, AIMemoryItem, ChatMessage, AppContextType } from "../types";
import { PRAXIS_LEX_DOCUMENT_IA_SYSTEM_PROMPT, PRAXIS_LEX_PROFESIONALES_IA_SYSTEM_PROMPT, PRAXIS_LEX_GENERAL_PERSONA_PROMPT } from "./prompts";

// Helper to get fresh instance with current API Key
const getAI = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API Key not found in environment variables");
    }
    return new GoogleGenAI({ apiKey: apiKey || '' });
};

// Helper: Robust Data URL Parsing
const parseDataUrl = (dataUrl: string): { mimeType: string, base64: string } => {
    let mimeType = 'image/png';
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
    base64 = base64.replace(/\s/g, '');
    return { mimeType, base64 };
};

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
        model: "gemini-2.5-flash",
        config: {
            systemInstruction: systemInstruction,
            maxOutputTokens: 8192, // Maximized for long legal docs
            temperature: 0.3, // Lower temp for legal precision
            tools: [
                { googleSearch: {} },
                { codeExecution: {} }
            ]
        },
        history: geminiHistory as any
    });
};

export const sendMessageToGemini = async (message: string, contextData: Partial<AppContextType>, history: ChatMessage[] = []): Promise<string> => {
  const chat = getChatSession(contextData, history); 
  const result: GenerateContentResponse = await chat.sendMessage({ message });
  return result.text || '';
};

export const sendMessageStreamToGemini = async (message: string, contextData: Partial<AppContextType>, history: ChatMessage[] = []) => {
    const chat = getChatSession(contextData, history); 
    return chat.sendMessageStream({ message });
};

// Document Generation (Unified with Chat Context)
export const generateLegalDocumentWithHistory = async (
    userPrompt: string,
    contextData: Partial<AppContextType>,
    history: {role: 'user' | 'model', text: string}[],
    files: {base64: string, mimeType: string}[] = []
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
        model: "gemini-2.5-flash", 
        contents: contents,
        config: {
            systemInstruction: fullSystemPrompt,
            maxOutputTokens: 8192, // Critical for full document generation
            temperature: 0.2 // Very precise
        }
    });

    return response.text || "";
};

// ... (Rest of exports remain consistent)
export const parseProfessionalData = async (rawText: string): Promise<any> => {
    const ai = getAI();
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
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
        model: 'gemini-2.5-flash', 
        contents: { parts: parts },
        config: { maxOutputTokens: 8192 }
    });
    return response.text || '';
};

export const connectToLiveAPI = async (contextData: Partial<AppContextType>, callbacks: any) => {
    const ai = getAI();
    const systemPrompt = createSystemInstruction(contextData);
    return await ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: callbacks,
        config: {
            systemInstruction: systemPrompt,
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
            responseModalities: [Modality.AUDIO], 
            outputAudioTranscription: {} 
        }
    });
};

export const generateImageWithGemini = async (prompt: string, size: '1K' | '2K' | '4K'): Promise<string | null> => {
    return null; // Disabled as per requirement to focus on Legal Text
};

export const resetChatSession = () => {};
