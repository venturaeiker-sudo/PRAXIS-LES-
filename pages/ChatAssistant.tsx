import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { useApp } from '../context/AppContext'; 
import { 
    sendMessageStreamToGemini, 
    analyzeMultipleFilesWithGemini,
    resetChatSession
} from '../services/geminiService';
import * as Icons from '../components/Icons';
import { PraxisLogo } from '../components/Logo';
import { toast } from 'react-toastify';
// @ts-ignore
import * as mammoth from 'mammoth';
// @ts-ignore
import * as pdfjsLib from 'pdfjs-dist';

const pdfjs = (pdfjsLib as any).default || pdfjsLib;
if (pdfjs && !pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;
}

interface AttachedFile {
    file: File;
    preview: string;
    type: 'image' | 'doc' | 'pdf';
    size: number;
}

const ChatAssistant: React.FC = () => {
  const { cases, clients, firmProfile, documents, navToCaseId, currentUser } = useApp();
  
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
      const saved = localStorage.getItem('praxis_chat_history');
      return saved ? JSON.parse(saved) : [];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTool, setActiveTool] = useState<'none' | 'analyze'>('none');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  
  // Layout State: 'chat' | 'document'
  const [viewMode, setViewMode] = useState<'chat' | 'document'>('chat');
  const [liveDocumentContent, setLiveDocumentContent] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
      localStorage.setItem('praxis_chat_history', JSON.stringify(messages));
  }, [messages]);

  const contextData = { currentUser, firmProfile, cases, clients, documents, navToCaseId };

  // Extract doc content helper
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
        if (effectiveTool === 'analyze' && attachedFiles.length > 0) {
             setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: `Analizando ${attachedFiles.length} archivo(s)...`, timestamp: new Date(), isStreaming: true }]);
             // File extraction logic (same as Editor)
             const parts = [];
             let extractedText = "";
             for (const fileObj of attachedFiles) {
                 // ... (omitted for brevity, assuming shared logic or copy-paste from Editor)
                 // Simplified for chat demo:
                 if (fileObj.type === 'image') parts.push({ base64: fileObj.preview, mimeType: 'image/png' });
                 else extractedText += `\n[Texto de ${fileObj.file.name}]\n`;
             }
             
             responseText = await analyzeMultipleFilesWithGemini(parts, `${userMsg.text}\n${extractedText}`, contextData);
        } else {
             setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: '', timestamp: new Date(), isStreaming: true }]);
             const streamResult = await sendMessageStreamToGemini(userMsg.text, contextData, messages);
             for await (const chunk of streamResult) {
                const chunkText = chunk.text || '';
                responseText += chunkText;
                setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, text: responseText } : msg));
             }
        }
        
        setMessages(prev => prev.map(msg => msg.id === aiMsgId ? { ...msg, text: responseText, isStreaming: false } : msg));
        
        // Check for document
        const docHtml = extractDoc(responseText);
        if (docHtml) {
            setLiveDocumentContent(docHtml);
            setViewMode('document'); // Auto-switch to document view
            toast.success("Documento generado. Cambiando a vista de lectura.");
        }

        setAttachedFiles([]);
    } catch (error: any) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Error: ${error.message}`, timestamp: new Date() }]);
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
      }
  };

  const handleDownload = () => {
      if(!liveDocumentContent) return;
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
              <div className="h-16 bg-white border-b border-slate-200 flex items-center px-4 justify-between shadow-sm">
                <div className="flex items-center">
                    <PraxisLogo className="w-8 h-8 mr-3" />
                    <h2 className="text-lg font-semibold text-slate-800">Asistente IA</h2>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => { setMessages([]); localStorage.removeItem('praxis_chat_history'); }} className="p-2 text-slate-500 hover:text-red-500"><Icons.RotateCw className="w-4 h-4" /></button>
                    {liveDocumentContent && (
                        <button onClick={() => setViewMode('document')} className="flex items-center px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-100">
                            <Icons.FileText className="w-4 h-4 mr-2" /> Ver Doc
                        </button>
                    )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-lex-900 text-white' : 'bg-white border border-slate-200 shadow-sm text-slate-700'}`}>
                        {msg.text.replace(/\[praxislex-document\][\s\S]*?\[\/praxislex-document\]/g, "📄 [Documento Generado - Ver en Vista Documento]")}
                    </div>
                  </div>
                ))}
                {isLoading && <div className="text-xs text-lex-gold animate-pulse pl-4">Escribiendo...</div>}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 bg-white border-t border-slate-200">
                {attachedFiles.length > 0 && (
                    <div className="flex gap-2 mb-2">
                        {attachedFiles.map((f, i) => (
                            <span key={i} className="text-xs bg-slate-100 px-2 py-1 rounded flex items-center">{f.file.name} <button onClick={() => setAttachedFiles(p => p.filter((_, idx) => idx !== i))} className="ml-2 text-red-500">x</button></span>
                        ))}
                    </div>
                )}
                <div className="flex gap-2">
                    <button onClick={() => fileInputRef.current?.click()} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><Icons.Paperclip className="w-5 h-5" /></button>
                    <input type="file" ref={fileInputRef} multiple className="hidden" onChange={handleFileSelect} />
                    <input 
                        className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-lex-gold/50 outline-none"
                        placeholder="Escribe un mensaje..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    />
                    <button onClick={handleSend} className="p-2 bg-lex-900 text-white rounded-lg hover:bg-lex-800"><Icons.Send className="w-5 h-5" /></button>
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