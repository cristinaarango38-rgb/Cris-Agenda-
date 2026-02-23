
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality, Type, LiveServerMessage } from '@google/genai';
import { Priority } from '../types';

interface VoiceAssistantProps {
  onAddTask: (task: { title: string; category: string; priority: Priority; reminder?: number }) => void;
}

// Funciones de utilidad para audio
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onAddTask }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<string>('');
  
  const sessionRef = useRef<any>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  const stopAssistant = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    sourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    sourcesRef.current.clear();
    setIsActive(false);
    setStatus('');
  };

  const startAssistant = async () => {
    try {
      setIsActive(true);
      setStatus('Iniciando...');
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      // Inicializar contextos de audio
      if (!inputAudioContextRef.current) {
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      if (!outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      await inputAudioContextRef.current.resume();
      await outputAudioContextRef.current.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const addTaskTool = {
        name: 'add_task',
        parameters: {
          type: Type.OBJECT,
          description: 'Crea una nueva tarea basada en la petición del usuario.',
          properties: {
            title: { type: Type.STRING, description: 'Título de la tarea' },
            category: { type: Type.STRING, description: 'Categoría lógica' },
            priority: { type: Type.STRING, enum: ['Baja', 'Media', 'Alta'] },
            reminder: { type: Type.NUMBER, description: 'Timestamp en ms si se pide tiempo' }
          },
          required: ['title', 'category', 'priority']
        }
      };

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ functionDeclarations: [addTaskTool] }],
          systemInstruction: `Eres un asistente virtual de organización personal de alto nivel. 
          Tu objetivo es ayudar al usuario a gestionar su vida. 
          Hoy es ${new Date().toLocaleString()}. 
          Si el usuario dice una tarea, usa add_task. 
          Confirma siempre con voz cálida y profesional.`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
          }
        },
        callbacks: {
          onopen: () => {
            setStatus('Asistente activo');
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(s => {
                try { s.sendRealtimeInput({ media: pcmBlob }); } catch(e) {}
              });
            };

            source.connect(scriptProcessor);
            const silentGain = inputAudioContextRef.current!.createGain();
            silentGain.gain.value = 0;
            scriptProcessor.connect(silentGain);
            silentGain.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Manejo de Herramientas
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'add_task') {
                  const args = fc.args as any;
                  onAddTask({
                    title: args.title,
                    category: args.category,
                    priority: args.priority as Priority,
                    reminder: args.reminder || undefined
                  });
                  sessionPromise.then(s => s.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result: "Tarea añadida correctamente" } }
                  }));
                }
              }
            }

            // Manejo de Interrupción
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            // Reproducción de Audio
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const buffer = await decodeAudioData(decode(audioData), outputAudioContextRef.current, 24000, 1);
              const source = outputAudioContextRef.current.createBufferSource();
              source.buffer = buffer;
              source.connect(outputAudioContextRef.current.destination);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
          },
          onerror: (e) => {
            console.error("Assistant Error:", e);
            setStatus('Reintentando...');
          },
          onclose: () => {
            setIsActive(false);
            setStatus('');
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setStatus('Error');
      setIsActive(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 my-4">
      <div className="relative group">
        {isActive && (
          <div className="absolute inset-[-12px] flex items-center justify-center">
            <div className="w-full h-full bg-indigo-500/10 rounded-full animate-ping" />
            <div className="absolute inset-[-4px] bg-indigo-500/5 rounded-full animate-pulse" />
          </div>
        )}
        <button
          onClick={isActive ? stopAssistant : startAssistant}
          className={`relative z-10 flex items-center justify-center w-14 h-14 rounded-full transition-all duration-500 shadow-2xl ${
            isActive 
              ? 'bg-red-500 scale-110 shadow-red-200 ring-4 ring-red-50' 
              : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-105'
          }`}
        >
          {isActive ? (
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 00-3 3v8a3 3 0 003 3s3 0 3-3V5a3 3 0 00-3-3z" />
            </svg>
          )}
        </button>
      </div>
      {status && (
        <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full animate-in fade-in zoom-in">
          {status}
        </span>
      )}
    </div>
  );
};
