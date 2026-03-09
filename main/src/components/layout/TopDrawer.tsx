import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { 
  X, Camera, Calculator, Calendar, Clock, Settings, 
  FileText, Music, Video, Image, Globe, Terminal, 
  Folder, Cloud, Wifi, Bluetooth 
} from 'lucide-react';

const apps = [
  { id: 'camera', name: 'Camera', icon: Camera, color: 'hsl(185 100% 50%)' },
  { id: 'calculator', name: 'Calculator', icon: Calculator, color: 'hsl(45 100% 55%)' },
  { id: 'calendar', name: 'Calendar', icon: Calendar, color: 'hsl(0 84% 60%)' },
  { id: 'clock', name: 'Clock', icon: Clock, color: 'hsl(270 80% 60%)' },
  { id: 'notes', name: 'Notes', icon: FileText, color: 'hsl(150 80% 45%)' },
  { id: 'music', name: 'Music', icon: Music, color: 'hsl(330 90% 60%)' },
  { id: 'video', name: 'Video', icon: Video, color: 'hsl(200 100% 55%)' },
  { id: 'gallery', name: 'Gallery', icon: Image, color: 'hsl(280 80% 55%)' },
  { id: 'browser', name: 'Browser', icon: Globe, color: 'hsl(210 100% 55%)' },
  { id: 'terminal', name: 'Terminal', icon: Terminal, color: 'hsl(120 80% 45%)' },
  { id: 'files', name: 'Files', icon: Folder, color: 'hsl(35 100% 55%)' },
  { id: 'cloud', name: 'Cloud', icon: Cloud, color: 'hsl(195 100% 55%)' },
];

const quickSettings = [
  { id: 'wifi', name: 'Wi-Fi', icon: Wifi, active: true },
  { id: 'bluetooth', name: 'Bluetooth', icon: Bluetooth, active: false },
  { id: 'settings', name: 'Settings', icon: Settings, active: false },
];

export const TopDrawer = () => {
  const { topDrawerOpen, toggleTopDrawer, setActiveApp, closeAllDrawers } = useAppStore();

  const handleAppClick = (appId: string) => {
    setActiveApp(appId);
    closeAllDrawers();
  };

  return (
    <div className={cn('drawer drawer-top', topDrawerOpen && 'open')}>
      {/* Header with quick settings */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <h2 className="text-lg font-semibold gradient-text font-display tracking-wider">APPS & TOOLS</h2>
        <div className="flex items-center gap-2">
          {quickSettings.map((setting) => (
            <button
              key={setting.id}
              className={cn(
                'p-2 rounded-lg transition-all',
                setting.active 
                  ? 'bg-primary/20 text-primary' 
                  : 'text-muted-foreground hover:bg-muted/50'
              )}
            >
              <setting.icon className="w-5 h-5" />
            </button>
          ))}
          <button 
            onClick={toggleTopDrawer}
            className="p-2 rounded-lg glass-hover ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* App grid */}
      <div className="flex-1 p-4 overflow-auto hide-scrollbar">
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
          {apps.map((app) => (
            <button
              key={app.id}
              onClick={() => handleAppClick(app.id)}
              className="app-icon group"
            >
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-1 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${app.color}20` }}
              >
                <app.icon className="w-6 h-6" style={{ color: app.color }} />
              </div>
              <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                {app.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Drag handle */}
      <div className="flex justify-center py-2">
        <div className="w-12 h-1 rounded-full bg-muted-foreground/30" />
      </div>
    </div>
  );
};
