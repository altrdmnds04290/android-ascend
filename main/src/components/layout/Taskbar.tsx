import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { 
  Sparkles, Share2, ChevronUp, Trash2, 
  Globe, Folder, MemoryStick, HardDrive,
  Plus
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { toast } from 'sonner';

export const Taskbar = () => {
  const { 
    toggleLeftDrawer, 
    toggleRightDrawer, 
    toggleTopDrawer,
    pinnedApps,
    ramUsage,
    cacheSize,
    clearCache,
    setActiveApp,
  } = useAppStore();

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon || Globe;
  };

  const handleClearCache = () => {
    clearCache();
    toast.success('Cache cleared! Freed 156MB');
  };

  return (
    <div className="taskbar z-50">
      {/* Left section - AI trigger */}
      <button 
        onClick={toggleLeftDrawer}
        className="app-icon-small animate-pulse-glow"
      >
        <Sparkles className="w-5 h-5 text-primary" />
      </button>

      {/* Center section - Pinned apps */}
      <div className="flex items-center gap-2 flex-1 justify-center overflow-x-auto hide-scrollbar px-4">
        {pinnedApps.map((app) => {
          const Icon = getIcon(app.icon);
          return (
            <button
              key={app.id}
              onClick={() => setActiveApp(app.id)}
              className="app-icon-small group relative"
              title={app.name}
            >
              <Icon className="w-5 h-5 text-foreground group-hover:text-primary transition-colors" />
              <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-primary opacity-50" />
            </button>
          );
        })}
        <button className="app-icon-small border border-dashed border-muted-foreground/30">
          <Plus className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Right section - System info */}
      <div className="flex items-center gap-2">
        {/* RAM/Cache indicator */}
        <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-lg glass text-xs">
          <div className="flex items-center gap-1">
            <MemoryStick className="w-3.5 h-3.5 text-primary" />
            <span>{ramUsage}GB</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5 text-secondary" />
            <span>{cacheSize}MB</span>
          </div>
          <button 
            onClick={handleClearCache}
            className={cn(
              'p-1 rounded-md transition-colors',
              cacheSize > 0 ? 'hover:bg-destructive/20 text-destructive' : 'text-muted-foreground'
            )}
            disabled={cacheSize === 0}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Social trigger */}
        <button 
          onClick={toggleRightDrawer}
          className="app-icon-small"
        >
          <Share2 className="w-5 h-5 text-accent" />
        </button>

        {/* Apps trigger */}
        <button 
          onClick={toggleTopDrawer}
          className="app-icon-small"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
