import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';

interface UseVoiceRecognitionProps {
  onTranscript: (transcript: string) => void;
}

export const useVoiceRecognition = ({ onTranscript }: UseVoiceRecognitionProps) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const shouldListenRef = useRef(false);
  const silenceTimerRef = useRef<NodeJS.Timeout>();
  const startTimeRef = useRef<number>(0);
  const lastSpeechTimeRef = useRef<number>(0);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error('Speech recognition not supported');
      toast.error('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true; // keep session alive
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    (recognition as any).maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsListening(true);
      startTimeRef.current = Date.now();
      lastSpeechTimeRef.current = Date.now();
    };

    recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      const transcript = result[0].transcript;
      console.log(result.isFinal ? 'Final transcript:' : 'Interim transcript:', transcript);

      // Update last speech time
      lastSpeechTimeRef.current = Date.now();
      
      // Clear any existing silence timer
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }

      if (result.isFinal) {
        console.log('Final transcript received:', transcript);
        const elapsedTime = Date.now() - startTimeRef.current;
        
        // Start silence detection timer (3-4 seconds)
        silenceTimerRef.current = setTimeout(() => {
          const timeSinceLastSpeech = Date.now() - lastSpeechTimeRef.current;
          const totalElapsed = Date.now() - startTimeRef.current;
          
          console.log(`Silence detected. Time since last speech: ${timeSinceLastSpeech}ms, Total elapsed: ${totalElapsed}ms`);
          
          // Only stop if minimum 15 seconds have passed OR if silence is longer than 4 seconds
          if (totalElapsed >= 15000 || timeSinceLastSpeech >= 4000) {
            shouldListenRef.current = false;
            onTranscript(transcript);
            try { recognition.stop(); } catch {}
          }
        }, 3500); // 3.5 seconds of silence
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        toast.error('Microphone access denied. Please enable it in your browser settings.');
      } else if (event.error === 'no-speech') {
        toast.info('No speech detected. Please try speaking again.');
      } else if (event.error === 'aborted') {
        console.log('Recognition aborted');
      } else {
        toast.error(`Speech error: ${event.error}. Please try again.`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      setIsListening(false);

      // Auto-restart if user still wants to listen (prevents instant-off behavior)
      if (shouldListenRef.current) {
        console.log('Auto-restarting recognition...');
        setTimeout(() => {
          try {
            recognition.start();
          } catch (e) {
            console.warn('Restart failed:', e);
          }
        }, 200);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, [onTranscript]);

  const startListening = useCallback(async () => {
    console.log('startListening called, isListening:', isListening);

    if (!recognitionRef.current) {
      toast.error('Speech recognition not initialized');
      return;
    }

    if (isListening) {
      console.log('Already listening, ignoring');
      return;
    }

    // Request microphone permission first
    try {
      console.log('Requesting microphone permission...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      console.log('Microphone permission granted');
    } catch (error) {
      console.error('Microphone permission error:', error);
      toast.error('Please allow microphone access to use voice features');
      return;
    }

    try {
      shouldListenRef.current = true;
      console.log('Starting recognition...');
      recognitionRef.current.start();
    } catch (error: any) {
      console.error('Error starting recognition:', error);
      if (String(error?.message || '').includes('already started')) {
        try { recognitionRef.current.stop(); } catch {}
        setTimeout(() => {
          try { recognitionRef.current.start(); } catch {}
        }, 150);
      } else {
        toast.error('Failed to start listening. Please try again.');
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    console.log('stopListening called');
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
  }, []);

  return {
    isListening,
    startListening,
    stopListening,
  };
};
