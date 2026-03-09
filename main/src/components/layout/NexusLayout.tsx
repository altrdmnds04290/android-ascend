import { ReactNode } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { LeftDrawer } from './LeftDrawer';
import { RightDrawer } from './RightDrawer';
import { TopDrawer } from './TopDrawer';
import { Taskbar } from './Taskbar';
import { useSwipeGestures } from '@/hooks/useSwipeGestures';

interface NexusLayoutProps {
  children: ReactNode;
}

export const NexusLayout = ({ children }: NexusLayoutProps) => {
  const { 
    leftDrawerOpen, 
    rightDrawerOpen, 
    topDrawerOpen, 
    closeAllDrawers,
    toggleLeftDrawer,
    toggleRightDrawer,
    toggleTopDrawer,
  } = useAppStore();

  const anyDrawerOpen = leftDrawerOpen || rightDrawerOpen || topDrawerOpen;

  // Swipe gesture handlers
  useSwipeGestures({
    threshold: 50,
    edgeWidth: 25,
    topEdgeHeight: 50,
    onSwipeRight: () => {
      if (!anyDrawerOpen) toggleLeftDrawer();
    },
    onSwipeLeft: () => {
      if (!anyDrawerOpen) toggleRightDrawer();
    },
    onSwipeDown: () => {
      if (!anyDrawerOpen) toggleTopDrawer();
    },
    onSwipeUp: () => {
      if (topDrawerOpen) toggleTopDrawer();
    },
  });

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[80px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px]" />
      </div>

      {/* Edge swipe indicators */}
      <div className="fixed left-0 top-1/2 -translate-y-1/2 w-1 h-20 bg-gradient-to-b from-transparent via-primary/30 to-transparent rounded-r-full opacity-30 pointer-events-none" />
      <div className="fixed right-0 top-1/2 -translate-y-1/2 w-1 h-20 bg-gradient-to-b from-transparent via-secondary/30 to-transparent rounded-l-full opacity-30 pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 h-1 w-20 bg-gradient-to-r from-transparent via-accent/30 to-transparent rounded-b-full opacity-30 pointer-events-none" />

      {/* Overlay when drawer is open */}
      {anyDrawerOpen && (
        <div 
          className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={closeAllDrawers}
        />
      )}

      {/* Drawers */}
      <LeftDrawer />
      <RightDrawer />
      <TopDrawer />

      {/* Main content area */}
      <main 
        className="relative h-full pb-16 overflow-auto hide-scrollbar"
        style={{ paddingBottom: 'calc(var(--taskbar-height) + 16px)' }}
      >
        {children}
      </main>

      {/* Taskbar */}
      <Taskbar />
    </div>
  );
};
