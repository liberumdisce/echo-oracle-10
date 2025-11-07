import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const figures = [
  { name: 'Einstein', icon: '🧑‍🔬' },
  { name: 'Cleopatra', icon: '👑' },
  { name: 'Da Vinci', icon: '🎨' },
  { name: 'Gandhi', icon: '🕊️' },
];

export const HistoricalFigures = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm animate-fade-out pointer-events-none">
      <div className="grid grid-cols-2 gap-8 md:gap-12">
        {figures.map((figure, index) => (
          <div
            key={figure.name}
            className="flex flex-col items-center animate-fade-in"
            style={{ animationDelay: `${index * 0.2}s` }}
          >
            <div className="text-7xl md:text-9xl opacity-60 animate-float" style={{ animationDelay: `${index * 0.3}s` }}>
              {figure.icon}
            </div>
            <p className="mt-4 text-sm md:text-base text-muted-foreground font-medium">
              {figure.name}
            </p>
          </div>
        ))}
      </div>
      
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-center animate-fade-in" style={{ animationDelay: '1s' }}>
        <p className="text-xl md:text-2xl text-foreground font-medium">
          Greetings traveler — I'm your historical companion.
        </p>
        <p className="mt-2 text-base md:text-lg text-muted-foreground">
          What shall we explore today?
        </p>
      </div>
    </div>
  );
};
