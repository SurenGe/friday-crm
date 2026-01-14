'use client';

import { useChat } from '@ai-sdk/react';
import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Mic, Sparkles, MicOff, Volume2, VolumeX, Camera, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
// ... остальные импорты

export function FridayPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { messages, input, setInput, handleInputChange, handleSubmit, isLoading, append } = useChat({
    api: '/api/ai',
    // ...
  });

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, 400, 300);
        const imageData = canvasRef.current.toDataURL('image/jpeg', 0.8);
        
        // Отправляем изображение Пятнице
        append({
          role: 'user',
          content: 'Проанализируй этот кадр.',
          data: { image: imageData } // Передаем как дополнительные данные
        });
        
        // Останавливаем камеру
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setShowCamera(false);
      }
    }
  };


  // Система проактивности Пятницы
  useEffect(() => {
    const checkProactive = async () => {
      try {
        const res = await fetch(`/api/ai/proactive?userId=2`); // ID мастера для теста
        const data = await res.json();
        if (data.active && !isOpen) {
          setIsOpen(true);
          append({
            id: data.id.toString(),
            role: 'assistant',
            content: data.message,
          });
        }
      } catch (e) {
        console.error("Friday error:", e);
      }
    };

    const interval = setInterval(checkProactive, 60000); // Проверка раз в минуту
    return () => clearInterval(interval);
  }, [isOpen, append]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'ru-RU';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [setInput]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Очищаем текст от Markdown
      const cleanText = text.replace(/[*#_]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ru-RU';
      utterance.rate = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <Button 
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full shadow-2xl bg-slate-900 hover:bg-slate-800 border-2 border-cyan-400/50 animate-pulse"
        >
          <Bot className="h-6 w-6 text-cyan-400" />
        </Button>
      ) : (
        <Card className="w-80 sm:w-96 h-[500px] flex flex-col shadow-2xl border-cyan-400/30 bg-slate-950 text-slate-100">
          <CardHeader className="flex flex-row items-center justify-between border-b border-cyan-400/20 py-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-cyan-400">
              <Sparkles className="h-4 w-4" />
              ПЯТНИЦА
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsMuted(!isMuted)} 
                className="h-8 w-8 text-slate-400"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="text-center py-10 space-y-2">
                <Bot className="h-10 w-10 mx-auto text-cyan-400/30" />
                <p className="text-sm text-slate-400 italic">"Чем могу помочь, сэр?"</p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  m.role === 'user' 
                  ? 'bg-cyan-600 text-white' 
                  : 'bg-slate-800 border border-slate-700 text-slate-200'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 p-3 rounded-2xl text-xs animate-pulse text-cyan-400">
                  Анализирую данные...
                </div>
              </div>
            )}
          </CardContent>

          <form onSubmit={handleSubmit} className="p-4 border-t border-cyan-400/20 flex gap-2">
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              onClick={toggleListening}
              className={`shrink-0 ${isListening ? 'text-red-500 animate-bounce' : 'text-cyan-400 hover:text-cyan-300'}`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              onClick={startCamera}
              className="shrink-0 text-cyan-400 hover:text-cyan-300"
            >
              <Camera className="h-4 w-4" />
            </Button>

            <Input 
              value={input}
              onChange={handleInputChange}
              placeholder={isListening ? "Слушаю вас..." : "Команда для Пятницы..."} 
              className="bg-slate-900 border-slate-700 text-sm focus-visible:ring-cyan-400"
            />
            <Button type="submit" size="icon" disabled={isLoading || !input} className="bg-cyan-600 hover:bg-cyan-500 shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>

          {showCamera && (
            <div className="absolute inset-0 bg-black z-50 flex flex-col items-center justify-center p-4">
              <div className="relative w-full h-64 bg-slate-900 rounded-lg overflow-hidden border border-cyan-500">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <canvas ref={canvasRef} width="400" height="300" className="hidden" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                   <Scan className="h-24 w-24 text-cyan-400/50 animate-pulse" />
                </div>
              </div>
              <div className="flex gap-4 mt-4">
                <Button variant="destructive" onClick={() => setShowCamera(false)}>Отмена</Button>
                <Button className="bg-cyan-600 hover:bg-cyan-500" onClick={captureFrame}>
                  Сделать снимок
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
