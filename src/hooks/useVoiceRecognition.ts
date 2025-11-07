import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';

interface UseVoiceRecognitionProps {
  onTranscript: (transcript: string) => void;
}

export const useVoiceRecognition = ({ onTranscript }: UseVoiceRecognitionProps) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.error('Speech recognition not supported');
      toast.error('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsListening(true);
      // Set timeout to stop if no speech detected
      timeoutRef.current = setTimeout(() => {
        console.log('No speech detected, stopping...');
        recognition.stop();
        toast.info('No speech detected. Please try again.');
      }, 10000); // 10 second timeout
    };

    recognition.onresult = (event: any) => {
      console.log('Speech recognition result received');
      const result = event.results[event.results.length - 1];
      const transcript = result[0].transcript;
      
      if (result.isFinal) {
        console.log('Final transcript:', transcript);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        onTranscript(transcript);
      } else {
        console.log('Interim transcript:', transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        toast.error('Microphone access denied. Please enable microphone permissions in your browser settings.');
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
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (recognitionRef.current) {
        recognitionRef.current.abort();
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
      stream.getTracks().forEach(track => track.stop()); // Stop the stream immediately
      console.log('Microphone permission granted');
    } catch (error) {
      console.error('Microphone permission error:', error);
      toast.error('Please allow microphone access to use voice features');
      return;
    }

    try {
      console.log('Starting recognition...');
      recognitionRef.current.start();
    } catch (error: any) {
      console.error('Error starting recognition:', error);
      if (error.message.includes('already started')) {
        // Recognition already running, stop and restart
        recognitionRef.current.stop();
        setTimeout(() => {
          recognitionRef.current.start();
        }, 100);
      } else {
        toast.error('Failed to start listening. Please try again.');
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    console.log('stopListening called');
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  return {
    isListening,
    startListening,
    stopListening,
  };
};
