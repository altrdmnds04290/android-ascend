import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { AIChat } from '../ai/AIChat';
import { ImageGenerator } from '../ai/ImageGenerator';
import { MusicGenerator } from '../ai/MusicGenerator';
import { MessageSquare, Image, Music, X } from 'lucide-react';

export const LeftDrawer = () => {
  const { leftDrawerOpen, toggleLeftDrawer, activeAITab, setActiveAITab } = useAppStore();

  const tabs = [
    { id: 'chat' as const, icon: MessageSquare, label: 'Chat' },
    { id: 'image' as const, icon: Image, label: 'Image' },
    { id: 'music' as const, icon: Music, label: 'Music' },
  ];

  return (
    <div className={cn('drawer drawer-left', leftDrawerOpen && 'open')}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <h2 className="text-lg font-semibold gradient-text font-display tracking-wider">AI HUB</h2>
        <button 
          onClick={toggleLeftDrawer}
          className="p-2 rounded-lg glass-hover"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tab navigation */}
      <div className="flex p-2 gap-1 border-b border-border/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveAITab(tab.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg transition-all',
              activeAITab === tab.id 
                ? 'bg-primary/20 text-primary border border-primary/30' 
                : 'text-muted-foreground hover:bg-muted/50'
            )}
          >
            <tab.icon className="w-4 h-4" />
            <span className="text-sm font-medium">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeAITab === 'chat' && <AIChat />}
        {activeAITab === 'image' && <ImageGenerator />}
        {activeAITab === 'music' && <MusicGenerator />}
      </div>
    </div>
  );
};
