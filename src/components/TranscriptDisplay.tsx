import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Card } from './ui/card';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface TranscriptDisplayProps {
  messages: Message[];
}

export const TranscriptDisplay = ({ messages }: TranscriptDisplayProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <Card className="w-full max-w-3xl h-[400px] bg-card/50 backdrop-blur-lg border-primary/20 overflow-hidden">
      <div 
        ref={scrollRef}
        className="h-full overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent"
      >
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <p className="text-center">
              Your conversation will appear here...
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex",
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] px-4 py-3 rounded-2xl",
                  "animate-fade-in",
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary/50 text-foreground border border-primary/20'
                )}
              >
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
