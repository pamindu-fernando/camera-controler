
import React, { useState, useEffect, useRef } from 'react';
import ParticleCanvas from './components/ParticleCanvas';
import { ParticleState, TemplateType } from './types';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Camera, RefreshCcw, Hand, Palette, Heart, Flower2, Circle, PersonStanding, Sparkles } from 'lucide-react';

const COLORS = [
  '#00f2ff', // Cyan
  '#ff00f2', // Magenta
  '#f2ff00', // Yellow
  '#00ff0a', // Lime
  '#ffffff', // White
  '#ff4500'  // Orange
];

const TEMPLATES: { type: TemplateType; icon: React.ReactNode; label: string }[] = [
  { type: 'heart', icon: <Heart size={20} />, label: 'Heart' },
  { type: 'flower', icon: <Flower2 size={20} />, label: 'Flower' },
  { type: 'saturn', icon: <Circle size={20} />, label: 'Saturn' },
  { type: 'buddha', icon: <PersonStanding size={20} />, label: 'Buddha' },
  { type: 'fireworks', icon: <Sparkles size={20} />, label: 'Fire' },
];

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const App: React.FC = () => {
  const [state, setState] = useState<ParticleState>({
    template: 'saturn',
    color: '#00f2ff',
    tension: 0.5,
  });
  const [isLive, setIsLive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);

  // Gemini Hand-Tension Detection Logic
  const startGeminiSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 320, height: 240, frameRate: 15 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const config = {
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: "You are a gesture recognition system. Look at the camera feed. Determine the 'tension' of the user's hand: if the hand is fully clenched in a fist, output tension 0.0. If the hand is fully wide open with fingers spread, output tension 1.0. If in between, output a float between 0 and 1. Use the 'set_hand_tension' function to communicate the value. Do not speak.",
          tools: [{
            functionDeclarations: [{
              name: 'set_hand_tension',
              parameters: {
                type: 'OBJECT',
                properties: {
                  tension: { type: 'NUMBER', description: 'Float 0.0 to 1.0 representing hand openness' }
                },
                required: ['tension']
              }
            }]
          }]
        },
        callbacks: {
          onopen: () => {
            console.log('Gemini session opened');
            setIsLive(true);
            startStreaming();
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'set_hand_tension') {
                  const tension = (fc.args as any).tension;
                  setState(prev => ({ ...prev, tension: Math.max(0, Math.min(1, tension)) }));
                  // Reply to clear the call
                  sessionRef.current?.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result: 'ok' } }
                  });
                }
              }
            }
          },
          onerror: (e: any) => console.error('Gemini error:', e),
          onclose: () => {
            setIsLive(false);
            console.log('Gemini session closed');
          },
        }
      };

      const session = await ai.live.connect(config as any);
      sessionRef.current = session;

    } catch (err: any) {
      setCameraError(err.message);
      console.error(err);
    }
  };

  const startStreaming = () => {
    const interval = setInterval(() => {
      if (!sessionRef.current || !canvasRef.current || !videoRef.current) return;
      
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 320, 240);
        canvasRef.current.toBlob((blob) => {
          if (blob) {
            blob.arrayBuffer().then((buffer) => {
              sessionRef.current.sendRealtimeInput({
                media: { data: encode(new Uint8Array(buffer)), mimeType: 'image/jpeg' }
              });
            });
          }
        }, 'image/jpeg', 0.5);
      }
    }, 1000); // 1 FPS for efficiency

    return () => clearInterval(interval);
  };

  useEffect(() => {
    startGeminiSession();
    return () => {
      sessionRef.current?.close();
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black flex flex-col items-center justify-center text-white">
      <ParticleCanvas state={state} />

      {/* Header */}
      <div className="absolute top-0 w-full p-8 flex justify-between items-start z-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-light tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400">
            ZENPARTICLES
          </h1>
          <p className="text-sm opacity-50 uppercase tracking-tighter">Interactive Gesture Field</p>
        </div>

        <div className="flex items-center gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-3 rounded-2xl shadow-2xl">
          <div className="flex flex-col items-end">
            <span className="text-[10px] opacity-40 uppercase font-bold">Tension Engine</span>
            <span className={`text-xs font-mono ${isLive ? 'text-green-400' : 'text-red-400'}`}>
              {isLive ? 'SYSTEM READY' : 'CALIBRATING...'}
            </span>
          </div>
          <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
        </div>
      </div>

      {/* Main UI Overlay - Bottom Dock */}
      <div className="absolute bottom-10 flex flex-col items-center gap-6 z-10 w-full max-w-4xl px-4">
        
        {/* Color Palette */}
        <div className="flex gap-4 p-2 bg-white/5 backdrop-blur-2xl rounded-full border border-white/10">
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => setState(p => ({ ...p, color: c }))}
              style={{ backgroundColor: c }}
              className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 ${state.color === c ? 'border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.5)]' : 'border-transparent'}`}
            />
          ))}
        </div>

        {/* Templates Selector */}
        <div className="flex gap-2 p-2 bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 w-full justify-around overflow-x-auto">
          {TEMPLATES.map(t => (
            <button
              key={t.type}
              onClick={() => setState(p => ({ ...p, template: t.type }))}
              className={`flex flex-col items-center gap-2 px-6 py-4 rounded-2xl transition-all duration-300 ${state.template === t.type ? 'bg-white/20 scale-105 shadow-xl' : 'hover:bg-white/5'}`}
            >
              <div className={state.template === t.type ? 'text-cyan-400' : 'text-white'}>
                {t.icon}
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Camera Preview */}
      <div className="absolute top-24 right-8 w-48 h-36 bg-black rounded-2xl border border-white/10 overflow-hidden shadow-2xl group transition-all hover:scale-105">
        <video ref={videoRef} className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all" muted playsInline />
        <canvas ref={canvasRef} width={320} height={240} className="hidden" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-black/40 opacity-100 group-hover:opacity-0 transition-opacity">
          <Hand className="text-cyan-400 mb-1" size={24} />
          <span className="text-[10px] text-center font-bold">OPEN/CLOSE HAND TO SCALE</span>
        </div>
      </div>

      {/* Visual Indicator of Tension */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 h-64">
        <div className="h-full w-1.5 bg-white/10 rounded-full relative overflow-hidden">
          <div 
            className="absolute bottom-0 w-full bg-gradient-to-t from-fuchsia-500 to-cyan-400 transition-all duration-300"
            style={{ height: `${state.tension * 100}%` }}
          />
        </div>
        <span className="text-[10px] vertical-text font-bold rotate-180 uppercase tracking-widest opacity-40">Tension Sensor</span>
      </div>

      {cameraError && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500/80 p-4 rounded-xl text-xs font-bold z-50">
          CAMERA ERROR: {cameraError}. Please ensure camera permissions are enabled.
        </div>
      )}
    </div>
  );
};

export default App;
