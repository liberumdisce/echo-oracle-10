import { useState, useEffect } from 'react';
import { VoiceWidget } from '@/components/VoiceWidget';
import { TranscriptDisplay } from '@/components/TranscriptDisplay';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { HistoricalFigures } from '@/components/HistoricalFigures';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { Button } from '@/components/ui/button';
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

  const { speak, stopSpeaking, isSpeaking } = useTextToSpeech();

  const handleTranscript = async (transcript: string) => {
    console.log('User said:', transcript);
    
    // Add user message
    const userMessage: Message = { role: 'user', content: transcript };
    setMessages(prev => [...prev, userMessage]);
    
    // Set thinking state
    setConversationState('thinking');

    try {
      // Call AI chat function
      const { data, error } = await supabase.functions.invoke('voice-chat', {
        body: { 
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content }))
        }
      });

      if (error) throw error;

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response
      };

      setMessages(prev => [...prev, assistantMessage]);
      setLastAssistantMessage(data.response);
      
      // Speak the response
      setConversationState('speaking');
      speak(data.response);
      
    } catch (error: any) {
      console.error('Chat error:', error);
      toast.error(error.message || 'Failed to get response. Please try again.');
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
    if (isListening) {
      stopListening();
    } else {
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
      
      {/* Header */}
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

        {/* Control Buttons */}
        <div className="flex gap-4 animate-fade-in" style={{ animationDelay: '0.6s' }}>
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
  );
};

export default Index;
