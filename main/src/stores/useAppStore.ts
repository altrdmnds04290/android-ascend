import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PinnedApp {
  id: string;
  name: string;
  icon: string;
  type: 'app' | 'browser';
  url?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type?: 'text' | 'image' | 'music';
  mediaUrl?: string;
}

interface AppState {
  // Drawer states
  leftDrawerOpen: boolean;
  rightDrawerOpen: boolean;
  topDrawerOpen: boolean;
  
  // AI state
  aiMessages: Message[];
  isAILoading: boolean;
  activeAITab: 'chat' | 'image' | 'music';
  
  // Pinned apps on taskbar
  pinnedApps: PinnedApp[];
  
  // RAM/Cache info (simulated)
  ramUsage: number;
  cacheSize: number;
  
  // File system state
  currentPath: string;
  selectedFiles: string[];
  
  // Active app/view
  activeApp: string | null;
  
  // Actions
  toggleLeftDrawer: () => void;
  toggleRightDrawer: () => void;
  toggleTopDrawer: () => void;
  closeAllDrawers: () => void;
  
  setActiveAITab: (tab: 'chat' | 'image' | 'music') => void;
  addAIMessage: (message: Message) => void;
  setAILoading: (loading: boolean) => void;
  clearAIMessages: () => void;
  
  pinApp: (app: PinnedApp) => void;
  unpinApp: (id: string) => void;
  
  clearCache: () => void;
  
  setCurrentPath: (path: string) => void;
  setSelectedFiles: (files: string[]) => void;
  
  setActiveApp: (app: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial states
      leftDrawerOpen: false,
      rightDrawerOpen: false,
      topDrawerOpen: false,
      
      aiMessages: [],
      isAILoading: false,
      activeAITab: 'chat',
      
      pinnedApps: [
        { id: 'browser', name: 'Browser', icon: 'Globe', type: 'browser' },
        { id: 'files', name: 'Files', icon: 'Folder', type: 'app' },
        { id: 'ai', name: 'AI Hub', icon: 'Sparkles', type: 'app' },
      ],
      
      ramUsage: 2.4,
      cacheSize: 156,
      
      currentPath: '/storage/emulated/0',
      selectedFiles: [],
      
      activeApp: null,
      
      // Actions
      toggleLeftDrawer: () => set((state) => ({ 
        leftDrawerOpen: !state.leftDrawerOpen,
        rightDrawerOpen: false,
        topDrawerOpen: false,
      })),
      
      toggleRightDrawer: () => set((state) => ({ 
        rightDrawerOpen: !state.rightDrawerOpen,
        leftDrawerOpen: false,
        topDrawerOpen: false,
      })),
      
      toggleTopDrawer: () => set((state) => ({ 
        topDrawerOpen: !state.topDrawerOpen,
        leftDrawerOpen: false,
        rightDrawerOpen: false,
      })),
      
      closeAllDrawers: () => set({ 
        leftDrawerOpen: false, 
        rightDrawerOpen: false, 
        topDrawerOpen: false 
      }),
      
      setActiveAITab: (tab) => set({ activeAITab: tab }),
      
      addAIMessage: (message) => set((state) => ({ 
        aiMessages: [...state.aiMessages, message] 
      })),
      
      setAILoading: (loading) => set({ isAILoading: loading }),
      
      clearAIMessages: () => set({ aiMessages: [] }),
      
      pinApp: (app) => set((state) => ({ 
        pinnedApps: [...state.pinnedApps, app] 
      })),
      
      unpinApp: (id) => set((state) => ({ 
        pinnedApps: state.pinnedApps.filter((app) => app.id !== id) 
      })),
      
      clearCache: () => set({ cacheSize: 0, ramUsage: 1.2 }),
      
      setCurrentPath: (path) => set({ currentPath: path }),
      
      setSelectedFiles: (files) => set({ selectedFiles: files }),
      
      setActiveApp: (app) => set({ activeApp: app }),
    }),
    {
      name: 'nexus-os-storage',
      partialize: (state) => ({
        pinnedApps: state.pinnedApps,
        aiMessages: state.aiMessages,
      }),
    }
  )
);
