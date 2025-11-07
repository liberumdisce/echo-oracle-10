import { Card } from './ui/card';
import { Badge } from './ui/badge';

interface DebugPanelProps {
  isListening: boolean;
  isSpeaking: boolean;
  conversationState: string;
  messageCount: number;
}

export const DebugPanel = ({ 
  isListening, 
  isSpeaking, 
  conversationState, 
  messageCount 
}: DebugPanelProps) => {
  return (
    <Card className="fixed bottom-4 right-4 p-4 bg-card/90 backdrop-blur-lg border-primary/20 text-xs space-y-2">
      <div className="font-semibold text-primary">Debug Info</div>
      <div className="space-y-1 text-muted-foreground">
        <div className="flex items-center justify-between gap-4">
          <span>State:</span>
          <Badge variant="outline">{conversationState}</Badge>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>Listening:</span>
          <Badge variant={isListening ? "default" : "secondary"}>
            {isListening ? 'Yes' : 'No'}
          </Badge>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>Speaking:</span>
          <Badge variant={isSpeaking ? "default" : "secondary"}>
            {isSpeaking ? 'Yes' : 'No'}
          </Badge>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>Messages:</span>
          <Badge variant="outline">{messageCount}</Badge>
        </div>
      </div>
    </Card>
  );
};
