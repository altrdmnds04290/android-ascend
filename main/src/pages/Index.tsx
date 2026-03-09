import { NexusLayout } from '@/components/layout/NexusLayout';
import { useAppStore } from '@/stores/useAppStore';
import { Sparkles, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';

const Index = () => {
  const { toggleLeftDrawer, toggleRightDrawer, toggleTopDrawer } = useAppStore();

  return (
    <NexusLayout>
      <div className="flex flex-col items-center justify-center min-h-full p-6">
        <div className="text-center mb-12">
          <div className="w-24 h-24 rounded-3xl glass flex items-center justify-center mx-auto mb-6 animate-float animate-pulse-glow">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold gradient-text mb-4 tracking-wider">
            NEXUS OS
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Your AI-powered creative hub. Swipe to explore.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 max-w-sm w-full">
          <button onClick={toggleLeftDrawer} className="flex flex-col items-center p-4 rounded-2xl glass-hover">
            <ChevronLeft className="w-6 h-6 text-primary mb-2" />
            <span className="text-xs text-muted-foreground">AI Hub</span>
          </button>
          <button onClick={toggleTopDrawer} className="flex flex-col items-center p-4 rounded-2xl glass-hover">
            <ChevronUp className="w-6 h-6 text-secondary mb-2" />
            <span className="text-xs text-muted-foreground">Apps</span>
          </button>
          <button onClick={toggleRightDrawer} className="flex flex-col items-center p-4 rounded-2xl glass-hover">
            <ChevronRight className="w-6 h-6 text-accent mb-2" />
            <span className="text-xs text-muted-foreground">Social</span>
          </button>
        </div>
      </div>
    </NexusLayout>
  );
};

export default Index;
