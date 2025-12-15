import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateLegalDocumentWithHistory } from '../services/geminiService';
import * as Icons from '../components/Icons';
import { toast } from 'react-toastify';
import { Document } from '../types';
// @ts-ignore
import * as mammoth from 'mammoth';
// @ts-ignore
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker safely
const pdfjs = (pdfjsLib as any).default || pdfjsLib;
if (pdfjs && !pdfjs.GlobalWorkerOptions.workerSrc) {
    // Use local bundled worker for offline support
    pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.js`;
}

interface AttachedFile {
    file: File;
    preview: string;
    type: 'pdf' | 'doc' | 'image' | 'excel' | 'txt';
    size: number;
}

interface EditorChatMessage {
    role: 'user' | 'model';
    text: string;
}

const AiDocumentEditor: React.FC = () => {
    const { currentUser, firmProfile, cases, addDocument, documents, navToCaseId } = useApp();

    // --- STATE ---
    const [activeCaseId, setActiveCaseId] = useState<string>(navToCaseId || '');
    const [editorContent, setEditorContent] = useState(''); // Stores HTML content
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);

    // View State
    const [isEditing, setIsEditing] = useState(false); // True = Source Code / Textarea, False = Visual / Iframe
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Chat History Persistence
    const [chatHistories, setChatHistories] = useState<Record<string, EditorChatMessage[]>>(() => {
        const saved = localStorage.getItem('praxis_editor_chat_histories');
        return saved ? JSON.parse(saved) : {};
    });

    const currentChat = chatHistories[activeCaseId] || [];
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    // Auto-save Timer
    const autoSaveTimeoutRef = useRef<any>(null);

    // --- EFFECTS ---
    useEffect(() => {
        localStorage.setItem('praxis_editor_chat_histories', JSON.stringify(chatHistories));
    }, [chatHistories]);

    useEffect(() => {
        if (navToCaseId) setActiveCaseId(navToCaseId);
    }, [navToCaseId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [currentChat]);

    // Auto-save logic when content changes in Edit Mode
    useEffect(() => {
        if (isEditing && activeCaseId && editorContent) {
            if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
            autoSaveTimeoutRef.current = setTimeout(() => {
                saveDocumentToCase(editorContent, true);
            }, 2000); // Debounce 2s
        }
        return () => {
            if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
        };
    }, [editorContent, isEditing]);

    // --- HELPER FUNCTIONS ---

    const updateChatHistory = (newMsg: EditorChatMessage) => {
        setChatHistories(prev => ({
            ...prev,
            [activeCaseId]: [...(prev[activeCaseId] || []), newMsg]
        }));
    };

    const extractContentFromResponse = (rawText: string): string => {
        // 1. Check for specific Praxis Lex tags
        const tagMatch = rawText.match(/\[praxislex-document\]([\s\S]*?)\[\/praxislex-document\]/);
        if (tagMatch && tagMatch[1]) {
            return tagMatch[1].trim();
        }

        // 2. Check for HTML document structure
        if (rawText.includes('<!DOCTYPE html>') || (rawText.includes('<html') && rawText.includes('</html>'))) {
            const htmlMatch = rawText.match(/(<!DOCTYPE html>[\s\S]*?<\/html>|<html[\s\S]*?<\/html>)/i);
            if (htmlMatch) return htmlMatch[0];
            return rawText;
        }

        return "";
    };

    const saveDocumentToCase = (content: string, isAutoSave = false) => {
        if (!activeCaseId || !content) return;

        const caseObj = cases.find(c => c.id === activeCaseId);
        const clientName = caseObj?.clientName || 'Cliente';
        const title = `Doc IA - ${new Date().toLocaleTimeString()}`;

        // In a real app, we would update an existing document ID if editing, 
        // here we simulate adding/updating by just notifying.
        // Ideally, we should have a `currentDocumentId` state to update the same record.

        if (!isAutoSave) {
            const newDoc: Document = {
                id: `DOC-${Date.now()}`,
                title: title,
                type: 'Pleading',
                caseId: activeCaseId,
                date: new Date().toISOString().split('T')[0],
                status: 'Draft',
                content: content
            };
            addDocument(newDoc);
            toast.success(`Documento guardado en expediente ${caseObj?.title}`);
        } else {
            // Silent update or small indicator
            // console.log("Auto-saved");
        }
    };

    // --- FILE HANDLING ---

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files) as File[];
            const remainingSlots = 10 - attachedFiles.length;
            const filesToProcess = filesArray.slice(0, remainingSlots);

            filesToProcess.forEach(file => {
                const fileNameLower = file.name.toLowerCase();
                const isPdf = file.type.includes('pdf');
                const isWord = fileNameLower.endsWith('.docx') || fileNameLower.endsWith('.doc');

                // Limits
                const LIMIT_PDF = 7 * 1024 * 1024; // 7MB
                const LIMIT_WORD = 20 * 1024 * 1024; // 20MB

                if (isPdf && file.size > LIMIT_PDF) {
                    updateChatHistory({
                        role: 'model',
                        text: `⚠️ El archivo '${file.name}' excede 7MB.\n\nSoluciones:\n1. Comprimir PDF: https://www.ilovepdf.com/compress_pdf\n2. Convertir a Word: https://www.ilovepdf.com/pdf_to_word\n3. Dividir PDF: https://www.ilovepdf.com/split_pdf\n\n¿Cuál prefiere?`
                    });
                    return;
                }

                if (isWord && file.size > LIMIT_WORD) {
                    updateChatHistory({
                        role: 'model',
                        text: `⚠️ El archivo '${file.name}' excede 20MB (Límite Word).`
                    });
                    return;
                }

                if (fileNameLower.endsWith('.doc')) {
                    toast.warn(`Formato .doc no soportado. Use .docx o PDF.`);
                    return;
                }

                const reader = new FileReader();
                reader.onloadend = () => {
                    let type: AttachedFile['type'] = 'doc';
                    if (file.type.includes('pdf')) type = 'pdf';
                    else if (file.type.startsWith('image/')) type = 'image';
                    else if (file.name.endsWith('.txt')) type = 'txt';

                    setAttachedFiles(prev => [...prev, {
                        file: file,
                        preview: reader.result as string,
                        type: type,
                        size: file.size
                    }]);
                };
                reader.readAsDataURL(file);
            });
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const extractTextFromPdf = async (file: File): Promise<string> => {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
            const pdfDoc = await loadingTask.promise;
            let fullText = "";
            const maxPages = Math.min(pdfDoc.numPages, 20);
            for (let i = 1; i <= maxPages; i++) {
                const page = await pdfDoc.getPage(i);
                const textContent = await page.getTextContent();
                fullText += `\n--- PÁGINA ${i} ---\n${textContent.items.map((item: any) => item.str).join(' ')}\n`;
            }
            return fullText;
        } catch (e) { return "[Error leyendo PDF]"; }
    };

    // --- GENERATION LOGIC ---

    const handleGenerate = async () => {
        if (!activeCaseId) {
            toast.error("Seleccione un expediente para vincular el documento.");
            return;
        }
        if (!prompt.trim() && attachedFiles.length === 0) return;

        setIsLoading(true);
        const userMsg = prompt || `Analizar archivos adjuntos.`;
        updateChatHistory({ role: 'user', text: userMsg });
        setPrompt('');

        try {
            const selectedCase = cases.find(c => c.id === activeCaseId);
            const contextData = {
                currentUser,
                firmProfile,
                cases: selectedCase ? [selectedCase] : [],
                documents: documents.filter(d => d.caseId === activeCaseId)
            };

            // Client-side text extraction
            const processedFiles = [];
            let textContext = "";

            for (const f of attachedFiles) {
                const fileNameLower = f.file.name.toLowerCase();
                if (fileNameLower.endsWith('.docx')) {
                    try {
                        const arrayBuffer = await f.file.arrayBuffer();
                        const result = await mammoth.extractRawText({ arrayBuffer });
                        textContext += `\n[CONTENIDO DOCX ${f.file.name}]:\n${result.value}\n`;
                    } catch (e) { textContext += `\n[Error DOCX ${f.file.name}]\n`; }
                } else if (f.type === 'pdf') {
                    const text = await extractTextFromPdf(f.file);
                    textContext += `\n[CONTENIDO PDF ${f.file.name}]:\n${text}\n`;
                } else if (f.file.type.startsWith('image/')) {
                    processedFiles.push({ base64: f.preview, mimeType: f.file.type });
                }
            }

            const fullPrompt = `${userMsg}\n\nCONTEXTO ADICIONAL DE ARCHIVOS:\n${textContext}`;

            // Call Gemini
            const responseText = await generateLegalDocumentWithHistory(fullPrompt, contextData, currentChat, processedFiles);

            // Parse result
            const extractedDoc = extractContentFromResponse(responseText);
            const chatResponse = responseText.replace(/\[praxislex-document\][\s\S]*?\[\/praxislex-document\]/, "").replace(/<!DOCTYPE html>[\s\S]*?<\/html>/, "").trim() || "Documento generado y listo para revisión.";

            updateChatHistory({ role: 'model', text: chatResponse });

            if (extractedDoc) {
                setEditorContent(extractedDoc);
                saveDocumentToCase(extractedDoc);
                setIsEditing(false); // Switch to visual mode to see result
            }

        } catch (error: any) {
            console.error("Critical Generation Error:", error);

            // Show specific error message from lower layers
            const errorMessage = error.message || "Error desconocido en el motor de IA.";
            toast.error(`Error de IA: ${errorMessage}`);

            updateChatHistory({
                role: 'model',
                text: `⚠️ **Error Crítico**: ${errorMessage}\n\nPor favor verifique su conexión a Internet o intente con archivos más pequeños.`
            });
        } finally {
            setIsLoading(false);
            setAttachedFiles([]);
        }
    };

    // --- TOOLBAR ACTIONS ---

    const handlePrint = () => {
        if (iframeRef.current && iframeRef.current.contentWindow) {
            iframeRef.current.contentWindow.print();
        }
    };

    const handleDownloadWord = () => {
        if (!editorContent) return;
        const blob = new Blob(['\ufeff', editorContent], {
            type: 'application/msword'
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Documento_Praxis_${activeCaseId}_${Date.now()}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleNewChat = () => {
        if (window.confirm("¿Iniciar nuevo chat? Se limpiará la conversación actual (el documento se mantiene).")) {
            setChatHistories(prev => ({
                ...prev,
                [activeCaseId]: []
            }));
            // Optional: setEditorContent(''); if we want to clear doc too
            toast.info("Nueva sesión iniciada.");
        }
    };

    // --- PAGINATION LOGIC (Simulated via Scroll) ---
    const A4_HEIGHT_PX = 1123; // Approx 297mm at 96dpi

    const handleNextPage = () => {
        if (iframeRef.current && iframeRef.current.contentWindow) {
            iframeRef.current.contentWindow.scrollBy({ top: A4_HEIGHT_PX, behavior: 'smooth' });
            setCurrentPage(prev => prev + 1);
        }
    };

    const handlePrevPage = () => {
        if (iframeRef.current && iframeRef.current.contentWindow) {
            iframeRef.current.contentWindow.scrollBy({ top: -A4_HEIGHT_PX, behavior: 'smooth' });
            setCurrentPage(prev => Math.max(1, prev - 1));
        }
    };

    // Update page count estimate when content loads
    const handleIframeLoad = () => {
        if (iframeRef.current && iframeRef.current.contentWindow) {
            const height = iframeRef.current.contentWindow.document.body.scrollHeight;
            setTotalPages(Math.max(1, Math.ceil(height / A4_HEIGHT_PX)));
        }
    };

    // Demo Content fallback
    const DEMO_DOC = `<!DOCTYPE html><html><body style="font-family: 'Times New Roman'; padding: 40px;"><h1 style="text-align:center">DOCUMENTO DE EJEMPLO</h1><p>Este es un visor de demostración. Genere un documento con la IA para ver el resultado real aquí.</p></body></html>`;

    const displayContent = editorContent || DEMO_DOC;

    return (
        <div className="flex flex-col h-full bg-slate-50 text-slate-900 animate-fadeIn">

            {/* HEADER / TOOLBAR */}
            <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 shadow-sm z-20 h-14">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-lex-900 rounded-lg shadow-sm">
                        <Icons.Sparkles className="w-4 h-4 text-lex-gold" />
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Editor Jurídico</h2>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <select
                                className="bg-slate-100 border-none rounded px-2 py-0.5 font-semibold text-slate-700 focus:ring-2 focus:ring-lex-gold cursor-pointer outline-none max-w-[200px] truncate"
                                value={activeCaseId}
                                onChange={(e) => setActiveCaseId(e.target.value)}
                            >
                                <option value="">-- Seleccionar Expediente --</option>
                                {cases.map(c => (
                                    <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* EDITOR TOOLBAR ACTIONS */}
                <div className="flex items-center gap-2">
                    {/* View Toggle */}
                    <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 mr-2">
                        <button
                            onClick={() => setIsEditing(false)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${!isEditing ? 'bg-white text-lex-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Vista
                        </button>
                        <button
                            onClick={() => setIsEditing(true)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${isEditing ? 'bg-white text-lex-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            Editar Código
                        </button>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center bg-slate-100 rounded-lg border border-slate-200 px-2 mr-2">
                        <button onClick={handlePrevPage} className="p-1 hover:text-lex-gold"><Icons.ArrowLeft className="w-3 h-3" /></button>
                        <span className="text-[10px] font-mono px-2 w-16 text-center">Pág {currentPage}</span>
                        <button onClick={handleNextPage} className="p-1 hover:text-lex-gold"><Icons.ArrowRight className="w-3 h-3" /></button>
                    </div>

                    <button onClick={handlePrint} className="flex items-center px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-md border border-slate-200 transition-colors">
                        <Icons.Printer className="w-3 h-3 mr-1.5" /> Imprimir
                    </button>
                    <button onClick={handleDownloadWord} className="flex items-center px-3 py-1.5 text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md border border-blue-200 transition-colors">
                        <Icons.Download className="w-3 h-3 mr-1.5" /> Word
                    </button>
                    <button onClick={() => saveDocumentToCase(editorContent)} className="flex items-center px-3 py-1.5 text-xs font-bold bg-green-50 text-green-700 hover:bg-green-100 rounded-md border border-green-200 transition-colors">
                        <Icons.Save className="w-3 h-3 mr-1.5" /> Guardar
                    </button>
                </div>
            </header>

            {/* MAIN CONTENT SPLIT */}
            <main className="flex-1 flex overflow-hidden">

                {/* LEFT: AI CHAT PANEL */}
                <section className="w-[35%] min-w-[300px] max-w-[450px] flex flex-col border-r border-slate-200 bg-white shadow-sm z-10 relative">

                    {/* Chat Toolbar */}
                    <div className="flex justify-between items-center px-4 py-2 border-b border-slate-100 bg-slate-50">
                        <span className="text-xs font-bold text-slate-500 uppercase">Asistente Jurídico</span>
                        <button onClick={handleNewChat} className="text-xs flex items-center text-lex-gold hover:underline"><Icons.Plus className="w-3 h-3 mr-1" /> Nuevo Chat</button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
                        {!activeCaseId ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center opacity-60">
                                <Icons.Briefcase className="w-12 h-12 mb-2" />
                                <p className="text-sm">Seleccione un expediente arriba para iniciar.</p>
                            </div>
                        ) : currentChat.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center opacity-60">
                                <Icons.MessageSquareText className="w-12 h-12 mb-2" />
                                <p className="text-sm">Inicie la redacción con Praxis Lex.</p>
                                <p className="text-xs mt-2 italic">"Redacta un contrato de alquiler..."</p>
                            </div>
                        ) : (
                            currentChat.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[90%] p-3 rounded-xl text-xs shadow-sm ${msg.role === 'user'
                                        ? 'bg-lex-900 text-white rounded-tr-none'
                                        : 'bg-slate-100 border border-slate-200 text-slate-700 rounded-tl-none'
                                        }`}>
                                        <div className="whitespace-pre-wrap">{msg.text}</div>
                                    </div>
                                </div>
                            ))
                        )}
                        {isLoading && (
                            <div className="flex justify-start w-full">
                                <div className="bg-slate-100 border border-slate-200 rounded-xl rounded-tl-none p-3 shadow-sm">
                                    <div className="flex space-x-1">
                                        <div className="w-1.5 h-1.5 bg-lex-gold rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-lex-gold rounded-full animate-bounce delay-75"></div>
                                        <div className="w-1.5 h-1.5 bg-lex-gold rounded-full animate-bounce delay-150"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* INPUT AREA */}
                    <div className="p-3 border-t border-slate-200 bg-slate-50">
                        {attachedFiles.length > 0 && (
                            <div className="flex gap-2 mb-2 overflow-x-auto pb-1 scrollbar-hide">
                                {attachedFiles.map((f, i) => (
                                    <div key={i} className="flex-shrink-0 bg-white border border-slate-200 rounded-md p-1.5 flex items-center gap-2 max-w-[150px] shadow-sm">
                                        <Icons.FileText className="w-3 h-3 text-lex-gold" />
                                        <span className="text-[10px] text-slate-700 truncate">{f.file.name}</span>
                                        <button onClick={() => setAttachedFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-red-500"><Icons.X className="w-3 h-3" /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="relative">
                            <textarea
                                className="w-full border border-slate-300 rounded-xl p-3 pr-10 text-xs focus:ring-2 focus:ring-lex-gold/50 outline-none resize-none shadow-sm bg-white"
                                rows={3}
                                placeholder={activeCaseId ? "Instrucciones para el documento..." : "Seleccione caso"}
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                disabled={!activeCaseId || isLoading}
                                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
                            />
                            <div className="absolute bottom-2 right-2 flex gap-1">
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-1.5 text-slate-400 hover:text-lex-900 hover:bg-slate-100 rounded transition-colors"
                                    title="Adjuntar Archivos"
                                >
                                    <Icons.Paperclip className="w-4 h-4" />
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    multiple
                                    accept=".pdf,.docx,.txt,image/*"
                                    onChange={handleFileSelect}
                                />
                                <button
                                    onClick={handleGenerate}
                                    disabled={isLoading || !activeCaseId || (!prompt.trim() && attachedFiles.length === 0)}
                                    className="p-1.5 bg-lex-900 text-white rounded hover:bg-lex-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-sm"
                                >
                                    <Icons.Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* RIGHT: DOCUMENT VIEWER / EDITOR */}
                <section className="flex-1 flex flex-col bg-slate-200/50 relative overflow-hidden">
                    <div className="flex-1 overflow-auto p-8 flex justify-center">
                        <div className="relative w-[210mm] min-h-[297mm] bg-white shadow-2xl transition-all duration-300">
                            {isEditing ? (
                                <textarea
                                    className="w-full h-full p-[25mm] font-mono text-xs border-none outline-none resize-none"
                                    value={editorContent}
                                    onChange={(e) => setEditorContent(e.target.value)}
                                    placeholder="El código HTML del documento aparecerá aquí para edición manual..."
                                />
                            ) : (
                                <iframe
                                    ref={iframeRef}
                                    title="Document Preview"
                                    srcDoc={displayContent}
                                    className="w-full h-full"
                                    style={{ border: 'none', minHeight: '297mm' }}
                                    sandbox="allow-same-origin allow-scripts allow-popups allow-modals"
                                    onLoad={handleIframeLoad}
                                />
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default AiDocumentEditor;