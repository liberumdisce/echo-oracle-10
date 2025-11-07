import { useState, useEffect } from 'react';
import { VoiceWidget } from '@/components/VoiceWidget';
import { TranscriptDisplay } from '@/components/TranscriptDisplay';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { HistoricalFigures } from '@/components/HistoricalFigures';
import { DebugPanel } from '@/components/DebugPanel';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

type ConversationState = 'idle' | 'listening' | 'thinking' | 'speaking';

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentTheme, setCurrentTheme] = useState('');
  const [conversationState, setConversationState] = useState<ConversationState>('idle');
  const [lastAssistantMessage, setLastAssistantMessage] = useState('');
  const [micReady, setMicReady] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [textInput, setTextInput] = useState('');

  const { speak, stopSpeaking, isSpeaking } = useTextToSpeech();

  const requestMic = async () => {
    try {
      console.log('🔐 Requesting microphone permission...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
      setMicReady('granted');
      toast.success('Microphone enabled');
    } catch (e) {
      console.error('Microphone permission error:', e);
      setMicReady('denied');
      toast.error('Please allow microphone access to use voice features.');
    }
  };

  const handleTranscript = async (transcript: string) => {
    console.log('📝 User said:', transcript);
    
    if (!transcript || transcript.trim().length === 0) {
      console.warn('Empty transcript received');
      toast.info('No speech detected. Please try again.');
      setConversationState('idle');
      return;
    }
    
    // Add user message
    const userMessage: Message = { role: 'user', content: transcript };
    setMessages(prev => [...prev, userMessage]);
    
    // Set thinking state
    setConversationState('thinking');
    console.log('🤔 Thinking...');

    try {
      console.log('📡 Calling AI with', messages.length + 1, 'messages');
      
      // Call AI chat function
      const { data, error } = await supabase.functions.invoke('voice-chat', {
        body: { 
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content }))
        }
      });

      console.log('📡 AI response received:', { data, error });

      if (error) {
        console.error('❌ AI Error:', error);
        throw error;
      }

      if (!data || !data.response) {
        throw new Error('No response from AI');
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response
      };

      console.log('🤖 Assistant says:', data.response);
      setMessages(prev => [...prev, assistantMessage]);
      setLastAssistantMessage(data.response);
      
      // Speak the response
      setConversationState('speaking');
      console.log('🔊 Speaking response...');
      speak(data.response);
      
    } catch (error: any) {
      console.error('❌ Chat error:', error);
      const errorMessage = error.message || 'Failed to get response. Please try again.';
      toast.error(errorMessage);
      setConversationState('idle');
    }
  };

  const { isListening, startListening, stopListening } = useVoiceRecognition({
    onTranscript: handleTranscript
  });

  useEffect(() => {
    if (isListening) {
      setConversationState('listening');
    } else if (!isSpeaking && conversationState === 'listening') {
      setConversationState('idle');
    }
  }, [isListening, isSpeaking, conversationState]);

  useEffect(() => {
    if (!isSpeaking && conversationState === 'speaking') {
      setConversationState('idle');
    }
  }, [isSpeaking, conversationState]);

  const handleToggleListening = () => {
    console.log('🎤 Toggle listening clicked. Current state:', isListening);

    if (micReady !== 'granted') {
      // If mic not enabled yet, request it first
      requestMic();
      return;
    }
    
    if (isSpeaking) {
      console.log('🔇 Stopping speech...');
      stopSpeaking();
    }
    
    if (isListening) {
      console.log('🛑 Stopping listening...');
      stopListening();
    } else {
      console.log('▶️ Starting listening...');
      setConversationState('listening');
      startListening();
    }
  };

  const handleRepeatLast = () => {
    if (lastAssistantMessage) {
      stopSpeaking();
      speak(lastAssistantMessage);
    } else {
      toast.info('No message to repeat');
    }
  };

  const handleThemeChange = (theme: string) => {
    setCurrentTheme(theme);
    document.documentElement.className = theme;
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 ${currentTheme}`}>
      <HistoricalFigures />
      
      {/* Debug Panel */}
      <DebugPanel 
        isListening={isListening}
        isSpeaking={isSpeaking}
        conversationState={conversationState}
        messageCount={messages.length}
      />
      
{/* Banner + Header */}
{micReady !== 'granted' && (
  <div className="absolute top-4 left-1/2 -translate-x-1/2">
    <Card className="px-4 py-3 bg-card/90 backdrop-blur-lg border-primary/20 flex items-center gap-3">
      <span className="text-sm text-muted-foreground">Microphone is not enabled.</span>
      <Button size="sm" onClick={requestMic}>Enable Microphone</Button>
    </Card>
  </div>
)}
<div className="absolute top-4 right-4 flex gap-2">
  <ThemeSwitcher onThemeChange={handleThemeChange} currentTheme={currentTheme} />
</div>

      <div className="w-full max-w-7xl mx-auto flex flex-col items-center gap-8">
        {/* Title */}
        <div className="text-center space-y-2 animate-fade-in">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground">
            Voice Companion
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Your gateway to wisdom and knowledge
          </p>
        </div>

        {/* Transcript Display */}
        <div className="w-full flex justify-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <TranscriptDisplay messages={messages} />
        </div>

        {/* Voice Widget */}
        <div className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <VoiceWidget 
            state={conversationState}
            onToggleListening={handleToggleListening}
          />
        </div>

        {/* Input + Controls */}
        <div className="w-full max-w-3xl flex flex-col items-stretch gap-3 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!textInput.trim()) {
                toast.info('Type something or use the microphone');
                return;
              }
              handleTranscript(textInput.trim());
              setTextInput('');
            }}
            className="flex gap-2"
          >
            <Input
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type your question..."
              className="bg-card/60 border-primary/20"
            />
            <Button
              type="submit"
              disabled={conversationState === 'thinking' || conversationState === 'speaking'}
            >
              Send
            </Button>
          </form>

          <div className="flex gap-4 justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={handleRepeatLast}
              disabled={!lastAssistantMessage || isSpeaking}
              className="bg-card/50 backdrop-blur-lg border-primary/20 hover:bg-card/70"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Repeat Last
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
