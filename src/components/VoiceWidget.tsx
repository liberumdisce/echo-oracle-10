import { useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ConversationState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface VoiceWidgetProps {
  state: ConversationState;
  onToggleListening: () => void;
}

export const VoiceWidget = ({ state, onToggleListening }: VoiceWidgetProps) => {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer pulsing rings */}
      {(state === 'listening' || state === 'speaking') && (
        <>
          <div className="absolute w-64 h-64 rounded-full bg-primary/10 animate-pulse-slow" />
          <div className="absolute w-56 h-56 rounded-full bg-primary/20 animate-pulse-slow" style={{ animationDelay: '0.5s' }} />
          <div className="absolute w-48 h-48 rounded-full bg-primary/30 animate-pulse-slow" style={{ animationDelay: '1s' }} />
        </>
      )}

      {/* Main voice circle */}
      <button
        onClick={onToggleListening}
        disabled={state === 'thinking'}
        className={cn(
          "relative w-40 h-40 rounded-full flex items-center justify-center",
          "transition-all duration-500 ease-out",
          "border-4 border-primary/50",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          state === 'idle' && "bg-card hover:bg-primary/10 hover:scale-105 cursor-pointer",
          state === 'listening' && "bg-primary/20 glow-effect scale-110 cursor-pointer",
          state === 'thinking' && "bg-primary/30 animate-pulse",
          state === 'speaking' && "bg-primary/40 glow-effect scale-110 cursor-pointer"
        )}
      >
        {/* Icon */}
        <div className="relative">
          {state === 'idle' && (
            <Mic className="w-16 h-16 text-primary" />
          )}
          {state === 'listening' && (
            <Mic className="w-16 h-16 text-primary animate-pulse" />
          )}
          {state === 'thinking' && (
            <div className="w-16 h-16 flex items-center justify-center">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          {state === 'speaking' && (
            <Volume2 className="w-16 h-16 text-primary animate-pulse" />
          )}
        </div>

        {/* State label */}
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <p className="text-sm font-medium text-muted-foreground">
            {state === 'idle' && 'Tap to speak'}
            {state === 'listening' && 'Listening...'}
            {state === 'thinking' && 'Thinking...'}
            {state === 'speaking' && 'Speaking...'}
          </p>
        </div>
      </button>
    </div>
  );
};
