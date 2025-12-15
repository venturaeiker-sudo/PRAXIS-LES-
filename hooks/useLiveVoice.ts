import { useState, useRef, useCallback, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { connectToLiveAPI } from '../services/geminiService';
import { toast } from 'react-toastify';

export type LiveVoiceState = 'idle' | 'connecting' | 'listening' | 'speaking';

export const useLiveVoice = () => {
    const { currentUser, firmProfile, cases, documents, navToCaseId } = useApp();
    const [state, setState] = useState<LiveVoiceState>('idle');
    const [volumeLevel, setVolumeLevel] = useState(0);

    // Refs for connection and audio
    const liveSession = useRef<any>(null);
    const audioContext = useRef<AudioContext | null>(null);
    const mediaStream = useRef<MediaStream | null>(null);
    const processor = useRef<ScriptProcessorNode | null>(null);
    const audioQueue = useRef<Float32Array[]>([]);
    const isPlayingRef = useRef(false);
    const nextPlayTime = useRef(0);

    // Initialize Audio Context on demand (browser policy)
    const initAudioContext = () => {
        if (!audioContext.current) {
            audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
    };

    const playAudioChunk = (base64Audio: string) => {
        if (!audioContext.current) return;

        const binaryString = window.atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        // Convert PCM 16-bit le to Float32
        const float32Data = new Float32Array(bytes.length / 2);
        const dataView = new DataView(bytes.buffer);
        for (let i = 0; i < bytes.length / 2; i++) {
            float32Data[i] = dataView.getInt16(i * 2, true) / 32768.0;
        }

        audioQueue.current.push(float32Data);
        scheduleNextPlayback();
    };

    const scheduleNextPlayback = () => {
        if (isPlayingRef.current || audioQueue.current.length === 0 || !audioContext.current) return;

        isPlayingRef.current = true;
        setState('speaking');

        const chunk = audioQueue.current.shift()!;
        const buffer = audioContext.current.createBuffer(1, chunk.length, 24000);
        buffer.getChannelData(0).set(chunk);

        const source = audioContext.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.current.destination);

        const currentTime = audioContext.current.currentTime;
        const start = Math.max(currentTime, nextPlayTime.current);
        source.start(start);
        nextPlayTime.current = start + buffer.duration;

        source.onended = () => {
            if (audioQueue.current.length === 0) {
                isPlayingRef.current = false;
                setState('listening');
            } else {
                scheduleNextPlayback(); // Play next immediately
            }
        };
    };

    const startSession = async () => {
        if (state !== 'idle') return;

        try {
            setState('connecting');
            initAudioContext();

            // 1. Setup Microphone input
            mediaStream.current = await navigator.mediaDevices.getUserMedia({
                audio: {
                    sampleRate: 16000,
                    channelCount: 1
                }
            });

            const contextData = { currentUser, firmProfile, cases, documents, navToCaseId };

            // 2. Connect to Gemini Live
            liveSession.current = await connectToLiveAPI(contextData, {
                onMessage: (msg: any) => {
                    // Handle server audio response
                    if (msg.serverContent?.modelTurn?.parts) {
                        for (const part of msg.serverContent.modelTurn.parts) {
                            if (part.inlineData && part.inlineData.mimeType.startsWith('audio/')) {
                                playAudioChunk(part.inlineData.data);
                            }
                        }
                    }
                    if (msg.serverContent?.turnComplete) {
                        // AI finished turn
                    }
                },
                onError: (err: any) => {
                    console.error("Gemini Live Error:", err);
                    toast.error("Error de conexión con voz IA");
                    disconnect();
                },
                onClose: () => {
                    console.log("Session Closed");
                    disconnect();
                }
            });

            // 3. Process Input Audio -> Send to Gemini
            const source = audioContext.current!.createMediaStreamSource(mediaStream.current);
            processor.current = audioContext.current!.createScriptProcessor(4096, 1, 1);

            processor.current.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);

                // Calculate volume for visualizer
                let sum = 0;
                for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
                setVolumeLevel(Math.sqrt(sum / inputData.length));

                // Convert Float32 to Int16 PCM base64
                const pcmData = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) {
                    const s = Math.max(-1, Math.min(1, inputData[i]));
                    pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
                }

                // Base64 encode
                let binary = '';
                const bytes = new Uint8Array(pcmData.buffer);
                for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
                const base64 = window.btoa(binary);

                // Send chunk
                liveSession.current.send({
                    realtimeInput: {
                        mediaChunks: [{
                            mimeType: "audio/pcm",
                            data: base64
                        }]
                    }
                });
            };

            source.connect(processor.current);
            processor.current.connect(audioContext.current!.destination); // Necessary for script processor to run

            setState('listening');
            toast.success("Voz en vivo activada");

        } catch (error) {
            console.error("Failed to start voice session:", error);
            toast.error("No se pudo iniciar el modo voz");
            disconnect();
        }
    };

    const disconnect = useCallback(() => {
        if (liveSession.current) {
            liveSession.current.close(); // Assuming close method exists or just disconnect
            liveSession.current = null;
        }
        if (mediaStream.current) {
            mediaStream.current.getTracks().forEach(t => t.stop());
            mediaStream.current = null;
        }
        if (processor.current && audioContext.current) {
            processor.current.disconnect();
            processor.current = null;
        }
        // Don't close AudioContext to reuse it, or strictly close if needed
        setState('idle');
        setVolumeLevel(0);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => disconnect();
    }, [disconnect]);

    return {
        state,
        volumeLevel,
        startSession,
        disconnect
    };
};
