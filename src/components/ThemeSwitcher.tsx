import { Button } from './ui/button';
import { Palette } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const themes = [
  { name: 'Gold', value: '' },
  { name: 'Sapphire', value: 'theme-sapphire' },
  { name: 'Emerald', value: 'theme-emerald' },
  { name: 'Crimson', value: 'theme-crimson' },
];

interface ThemeSwitcherProps {
  onThemeChange: (theme: string) => void;
  currentTheme: string;
}

export const ThemeSwitcher = ({ onThemeChange, currentTheme }: ThemeSwitcherProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="icon"
          className="bg-card/50 backdrop-blur-lg border-primary/20 hover:bg-card/70"
        >
          <Palette className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-card/90 backdrop-blur-lg border-primary/20">
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.value}
            onClick={() => onThemeChange(theme.value)}
            className={currentTheme === theme.value ? 'bg-primary/20' : ''}
          >
            {theme.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
