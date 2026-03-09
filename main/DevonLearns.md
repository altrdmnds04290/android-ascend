# 🎓 Devon's Complete NexusOS Learning Guide
## Everything You Need to Understand How This App Works

**Welcome Devon!** This file contains ALL the code from NexusOS with detailed explanations.
Think of it as your complete textbook for understanding modern React/TypeScript development.

---

# 📚 TABLE OF CONTENTS

1. [Project Structure Overview](#1-project-structure-overview)
2. [Entry Point Files](#2-entry-point-files)
3. [State Management with Zustand](#3-state-management-with-zustand)
4. [Custom React Hooks](#4-custom-react-hooks)
5. [Layout Components](#5-layout-components)
6. [AI Feature Components](#6-ai-feature-components)
7. [Styling System (CSS + Tailwind)](#7-styling-system-css--tailwind)
8. [Configuration Files](#8-configuration-files)
9. [PWA (Progressive Web App) Files](#9-pwa-progressive-web-app-files)
10. [How Everything Connects](#10-how-everything-connects)

---

# 1. PROJECT STRUCTURE OVERVIEW

```
nexus-os/
├── public/                    # Static files served directly
│   ├── manifest.json          # PWA configuration
│   ├── sw.js                  # Service Worker for offline support
│   └── favicon.ico            # Browser tab icon
│
├── src/                       # Source code (where we build the app)
│   ├── main.tsx               # Entry point - starts React
│   ├── App.tsx                # Root component - sets up routing
│   ├── index.css              # Global styles + design system
│   │
│   ├── components/            # Reusable UI pieces
│   │   ├── layout/            # Structural components
│   │   │   ├── NexusLayout.tsx    # Main wrapper with gestures
│   │   │   ├── LeftDrawer.tsx     # AI Hub drawer
│   │   │   ├── RightDrawer.tsx    # Social drawer
│   │   │   ├── TopDrawer.tsx      # Apps drawer
│   │   │   └── Taskbar.tsx        # Bottom navigation
│   │   │
│   │   ├── ai/                # AI feature components
│   │   │   ├── AIChat.tsx         # Chat with Ollama
│   │   │   ├── ImageGenerator.tsx # Image prompt enhancer
│   │   │   └── MusicGenerator.tsx # Lyrics/chords generator
│   │   │
│   │   └── ui/                # shadcn/ui components (pre-built)
│   │
│   ├── hooks/                 # Custom React hooks
│   │   ├── useOllama.ts       # Ollama API integration
│   │   └── useSwipeGestures.ts # Touch gesture detection
│   │
│   ├── stores/                # Global state management
│   │   └── useAppStore.ts     # Zustand store
│   │
│   ├── pages/                 # Route pages
│   │   ├── Index.tsx          # Home page
│   │   └── NotFound.tsx       # 404 page
│   │
│   └── lib/                   # Utilities
│       └── utils.ts           # Helper functions
│
├── index.html                 # HTML shell
├── tailwind.config.ts         # Tailwind CSS configuration
├── vite.config.ts             # Build tool configuration
└── package.json               # Dependencies list
```

---

# 2. ENTRY POINT FILES

## 2.1 index.html - The HTML Shell

This is the ONLY HTML file. React injects everything into `<div id="root">`.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Lovable App</title>
    <meta name="description" content="Lovable Generated Project" />
    <meta name="author" content="Lovable" />

    <!-- Open Graph meta tags for social sharing -->
    <meta property="og:title" content="Lovable App" />
    <meta property="og:description" content="Lovable Generated Project" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="https://lovable.dev/opengraph-image-p98pqg.png" />

    <!-- Twitter Card meta tags -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@Lovable" />
    <meta name="twitter:image" content="https://lovable.dev/opengraph-image-p98pqg.png" />
  </head>

  <body>
    <!-- React renders EVERYTHING inside this div -->
    <div id="root"></div>
    
    <!-- Load our React app -->
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Key Concepts:**
- `<meta viewport>` - Makes it responsive on mobile
- `og:` tags - Control how links look when shared on social media
- `type="module"` - Enables modern JavaScript imports

---

## 2.2 src/main.tsx - React's Starting Point

This file CREATES the React app and MOUNTS it to the DOM.

```tsx
import { createRoot } from "react-dom/client";  // React's DOM renderer
import App from "./App.tsx";                     // Our root component
import "./index.css";                            // Global styles

// Find the div with id="root" in index.html
// Create a React root there
// Render our App component inside it
createRoot(document.getElementById("root")!).render(<App />);
```

**The `!` means:** "Trust me TypeScript, this element exists (not null)"

---

## 2.3 src/App.tsx - The Root Component

Sets up everything the app needs: routing, state, and global providers.

```tsx
import { Toaster } from "@/components/ui/toaster";        // Notification toasts
import { Toaster as Sonner } from "@/components/ui/sonner"; // Another toast library
import { TooltipProvider } from "@/components/ui/tooltip"; // Tooltips on hover
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"; // Data fetching
import { BrowserRouter, Routes, Route } from "react-router-dom"; // URL routing
import Index from "./pages/Index";                        // Home page component
import NotFound from "./pages/NotFound";                  // 404 page component

// Create a React Query client for data fetching/caching
const queryClient = new QueryClient();

// The main App component - wraps everything
const App = () => (
  // QueryClientProvider: Enables data fetching with caching
  <QueryClientProvider client={queryClient}>
    
    {/* TooltipProvider: Makes tooltips work anywhere in the app */}
    <TooltipProvider>
      
      {/* Toast notifications (two systems for flexibility) */}
      <Toaster />
      <Sonner />
      
      {/* BrowserRouter: Enables URL-based navigation */}
      <BrowserRouter>
        
        {/* Routes: Define which component shows for which URL */}
        <Routes>
          {/* "/" shows the Index component */}
          <Route path="/" element={<Index />} />
          
          {/* "*" catches all other URLs - shows 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
```

**Provider Pattern:** Components wrapped in providers can access their features.
Think of it like WiFi - everything inside the router's range can use the internet.

---

# 3. STATE MANAGEMENT WITH ZUSTAND

## 3.1 src/stores/useAppStore.ts

Zustand is a simple state management library. It's like a global variable that React components can subscribe to.

```tsx
import { create } from 'zustand';           // The store creator
import { persist } from 'zustand/middleware'; // Saves to localStorage

// TypeScript INTERFACES define the SHAPE of data
// ===============================================

// What a pinned app looks like
export interface PinnedApp {
  id: string;          // Unique identifier
  name: string;        // Display name
  icon: string;        // Icon name from lucide-react
  type: 'app' | 'browser'; // Type of app
  url?: string;        // Optional URL for browser type
}

// What a chat message looks like
export interface Message {
  id: string;
  role: 'user' | 'assistant';  // Who sent it
  content: string;             // The text
  timestamp: Date;             // When it was sent
  type?: 'text' | 'image' | 'music'; // Optional media type
  mediaUrl?: string;           // Optional media URL
}

// The COMPLETE state shape
interface AppState {
  // ===== STATE VARIABLES =====
  
  // Drawer open/closed states (booleans)
  leftDrawerOpen: boolean;
  rightDrawerOpen: boolean;
  topDrawerOpen: boolean;
  
  // AI-related state
  aiMessages: Message[];        // Array of chat messages
  isAILoading: boolean;         // Is AI thinking?
  activeAITab: 'chat' | 'image' | 'music'; // Which tab is active
  
  // Taskbar apps
  pinnedApps: PinnedApp[];      // Apps shown in taskbar
  
  // System info (simulated)
  ramUsage: number;             // GB of RAM used
  cacheSize: number;            // MB of cache
  
  // File system
  currentPath: string;          // Current folder path
  selectedFiles: string[];      // Selected file names
  
  // Active app
  activeApp: string | null;     // Currently open app ID
  
  // ===== ACTIONS (functions that modify state) =====
  
  toggleLeftDrawer: () => void;     // void = returns nothing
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

// CREATE THE STORE
// ================
export const useAppStore = create<AppState>()(
  
  // persist() wraps the store to save some data to localStorage
  persist(
    
    // This function receives 'set' - used to update state
    (set) => ({
      
      // ===== INITIAL STATE VALUES =====
      leftDrawerOpen: false,
      rightDrawerOpen: false,
      topDrawerOpen: false,
      
      aiMessages: [],
      isAILoading: false,
      activeAITab: 'chat',
      
      // Default pinned apps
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
      
      // ===== ACTION IMPLEMENTATIONS =====
      
      // Toggle left drawer - also closes others (one drawer at a time)
      toggleLeftDrawer: () => set((state) => ({ 
        leftDrawerOpen: !state.leftDrawerOpen, // Toggle current state
        rightDrawerOpen: false,                // Close others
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
      
      // Close all drawers at once
      closeAllDrawers: () => set({ 
        leftDrawerOpen: false, 
        rightDrawerOpen: false, 
        topDrawerOpen: false 
      }),
      
      // Set which AI tab is active
      setActiveAITab: (tab) => set({ activeAITab: tab }),
      
      // Add a new message to the array
      addAIMessage: (message) => set((state) => ({ 
        aiMessages: [...state.aiMessages, message]  // Spread existing + add new
      })),
      
      setAILoading: (loading) => set({ isAILoading: loading }),
      
      // Clear all messages
      clearAIMessages: () => set({ aiMessages: [] }),
      
      // Add app to pinned list
      pinApp: (app) => set((state) => ({ 
        pinnedApps: [...state.pinnedApps, app] 
      })),
      
      // Remove app from pinned list by ID
      unpinApp: (id) => set((state) => ({ 
        pinnedApps: state.pinnedApps.filter((app) => app.id !== id) 
      })),
      
      // Reset cache and RAM (simulated)
      clearCache: () => set({ cacheSize: 0, ramUsage: 1.2 }),
      
      setCurrentPath: (path) => set({ currentPath: path }),
      setSelectedFiles: (files) => set({ selectedFiles: files }),
      setActiveApp: (app) => set({ activeApp: app }),
    }),
    
    // persist() configuration
    {
      name: 'nexus-os-storage',  // localStorage key name
      
      // Only save these fields (not all state)
      partialize: (state) => ({
        pinnedApps: state.pinnedApps,
        aiMessages: state.aiMessages,
      }),
    }
  )
);
```

**How to USE the store in a component:**

```tsx
// Import the hook
import { useAppStore } from '@/stores/useAppStore';

// In your component:
function MyComponent() {
  // Pick what you need from the store
  const { leftDrawerOpen, toggleLeftDrawer, aiMessages } = useAppStore();
  
  return (
    <button onClick={toggleLeftDrawer}>
      {leftDrawerOpen ? 'Close' : 'Open'} Drawer
    </button>
  );
}
```

---

# 4. CUSTOM REACT HOOKS

Hooks are reusable pieces of logic. They start with "use" by convention.

## 4.1 src/hooks/useOllama.ts - Ollama API Integration

```tsx
import { useState, useCallback } from 'react';

// Where your Ollama server runs
// Change this to your server's IP for network access
const OLLAMA_BASE_URL = 'http://localhost:11434';

// TypeScript interfaces for Ollama's data shapes
export interface OllamaMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
}

// THE HOOK
export const useOllama = () => {
  // Local state for this hook
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ===== FUNCTION: List available models =====
  // useCallback memoizes the function (prevents unnecessary re-creation)
  const listModels = useCallback(async (): Promise<OllamaModel[]> => {
    try {
      // fetch() makes HTTP requests
      const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
      
      // Check if request succeeded
      if (!response.ok) throw new Error('Failed to fetch models');
      
      // Parse JSON response
      const data = await response.json();
      return data.models || [];
    } catch (err) {
      console.error('Failed to list models:', err);
      return [];
    }
  }, []);

  // ===== FUNCTION: Stream chat (real-time token-by-token) =====
  const streamChat = useCallback(async (
    messages: OllamaMessage[],              // Chat history
    model: string = 'llama3.2',             // Model to use
    onToken: (token: string) => void,       // Called for each token
    onComplete: () => void                  // Called when done
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      // POST request to Ollama's chat endpoint
      const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          stream: true,  // Enable streaming
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.status}`);
      }

      // Get the response body as a readable stream
      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      // Decoder converts bytes to text
      const decoder = new TextDecoder();

      // Read the stream chunk by chunk
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // Decode the chunk and split into lines
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim());

        // Process each line (each is a JSON object)
        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            
            // If there's content, call the token callback
            if (json.message?.content) {
              onToken(json.message.content);
            }
            
            // If stream is done, finish up
            if (json.done) {
              onComplete();
              setIsLoading(false);
              return;
            }
          } catch {
            // Partial JSON, continue (streaming can split JSON)
          }
        }
      }

      onComplete();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error('Ollama stream error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ===== FUNCTION: Generate text (non-streaming) =====
  const generate = useCallback(async (
    prompt: string,
    model: string = 'llama3.2',
    system?: string                         // Optional system prompt
  ): Promise<string> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt,
          system,
          stream: false,  // Get complete response at once
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama error: ${response.status}`);
      }

      const data = await response.json();
      return data.response || '';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ===== FUNCTION: Generate enhanced image prompt =====
  const generateImagePrompt = useCallback(async (
    userPrompt: string,
    style: string,
    model: string = 'llama3.2'
  ): Promise<string> => {
    // System prompt tells the AI how to behave
    const systemPrompt = `You are an expert at creating detailed image generation prompts. 
Given a user's description and style preference, create a detailed, vivid prompt that would generate a stunning image.
Style: ${style}
Only output the enhanced prompt, nothing else.`;

    return generate(userPrompt, model, systemPrompt);
  }, [generate]);

  // ===== FUNCTION: Generate music content =====
  const generateMusic = useCallback(async (
    prompt: string,
    genre: string,
    type: 'lyrics' | 'chords' | 'structure',
    model: string = 'llama3.2'
  ): Promise<string> => {
    // Different system prompts for different output types
    const systemPrompts = {
      lyrics: `You are a talented songwriter. Write creative, emotional lyrics based on the user's prompt in the ${genre} genre. Format with verses, chorus, and bridge clearly labeled.`,
      chords: `You are a music theory expert. Create a chord progression for a ${genre} song based on the user's prompt. Include the progression, tempo suggestion, and key.`,
      structure: `You are a music producer. Create a detailed song structure for a ${genre} track based on the user's prompt. Include sections, timing, instruments, and production notes.`,
    };

    return generate(prompt, model, systemPrompts[type]);
  }, [generate]);

  // Return everything components need
  return {
    isLoading,
    error,
    listModels,
    streamChat,
    generate,
    generateImagePrompt,
    generateMusic,
  };
};
```

---

## 4.2 src/hooks/useSwipeGestures.ts - Touch Gesture Detection

```tsx
import { useEffect, useRef, useCallback } from 'react';

// Configuration for swipe behavior
interface SwipeConfig {
  threshold?: number;      // Minimum swipe distance (pixels)
  edgeWidth?: number;      // Width of edge zones (pixels)
  topEdgeHeight?: number;  // Height of top edge zone
  onSwipeLeft?: () => void;   // Callback functions
  onSwipeRight?: () => void;
  onSwipeDown?: () => void;
  onSwipeUp?: () => void;
}

// Track touch state
interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
  isEdgeSwipe: 'left' | 'right' | 'top' | null;
}

export const useSwipeGestures = (config: SwipeConfig) => {
  // Destructure config with defaults
  const {
    threshold = 50,
    edgeWidth = 25,
    topEdgeHeight = 50,
    onSwipeLeft,
    onSwipeRight,
    onSwipeDown,
    onSwipeUp,
  } = config;

  // useRef persists values between renders without causing re-renders
  const touchRef = useRef<TouchState | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  // Vibrate the device for haptic feedback
  const triggerHaptic = useCallback(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10); // 10ms vibration
    }
  }, []);

  // ===== TOUCH START HANDLER =====
  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];  // First finger
    const { clientX, clientY } = touch;
    const screenWidth = window.innerWidth;

    // Detect if touch started in an edge zone
    let isEdgeSwipe: 'left' | 'right' | 'top' | null = null;

    if (clientX <= edgeWidth) {
      isEdgeSwipe = 'left';
    } else if (clientX >= screenWidth - edgeWidth) {
      isEdgeSwipe = 'right';
    } else if (clientY <= topEdgeHeight) {
      isEdgeSwipe = 'top';
    }

    // Store touch start info
    touchRef.current = {
      startX: clientX,
      startY: clientY,
      startTime: Date.now(),
      isEdgeSwipe,
    };
  }, [edgeWidth, topEdgeHeight]);

  // ===== TOUCH MOVE HANDLER =====
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!touchRef.current?.isEdgeSwipe) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchRef.current.startX;
    const deltaY = touch.clientY - touchRef.current.startY;

    // Prevent page scrolling during edge swipes
    if (touchRef.current.isEdgeSwipe === 'left' && deltaX > 20) {
      e.preventDefault();
    } else if (touchRef.current.isEdgeSwipe === 'right' && deltaX < -20) {
      e.preventDefault();
    } else if (touchRef.current.isEdgeSwipe === 'top' && deltaY > 20) {
      e.preventDefault();
    }
  }, []);

  // ===== TOUCH END HANDLER =====
  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!touchRef.current) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchRef.current.startX;
    const deltaY = touch.clientY - touchRef.current.startY;
    const deltaTime = Date.now() - touchRef.current.startTime;

    // Only trigger on quick swipes (under 500ms)
    if (deltaTime > 500) {
      touchRef.current = null;
      return;
    }

    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    // Determine swipe direction based on edge start and movement
    if (touchRef.current.isEdgeSwipe === 'left' && deltaX > threshold && absX > absY) {
      triggerHaptic();
      onSwipeRight?.(); // Left edge + swipe right = open left drawer
    } else if (touchRef.current.isEdgeSwipe === 'right' && deltaX < -threshold && absX > absY) {
      triggerHaptic();
      onSwipeLeft?.();  // Right edge + swipe left = open right drawer
    } else if (touchRef.current.isEdgeSwipe === 'top' && deltaY > threshold && absY > absX) {
      triggerHaptic();
      onSwipeDown?.();  // Top edge + swipe down = open top drawer
    } else if (absY > threshold && deltaY < 0 && absY > absX) {
      triggerHaptic();
      onSwipeUp?.();    // Swipe up from anywhere (close top drawer)
    }

    touchRef.current = null;
  }, [threshold, onSwipeLeft, onSwipeRight, onSwipeDown, onSwipeUp, triggerHaptic]);

  // ===== ATTACH EVENT LISTENERS =====
  useEffect(() => {
    const element = elementRef.current || document;

    // Add listeners with options
    element.addEventListener('touchstart', handleTouchStart as EventListener, { passive: true });
    element.addEventListener('touchmove', handleTouchMove as EventListener, { passive: false });
    element.addEventListener('touchend', handleTouchEnd as EventListener, { passive: true });

    // Cleanup function (runs on unmount)
    return () => {
      element.removeEventListener('touchstart', handleTouchStart as EventListener);
      element.removeEventListener('touchmove', handleTouchMove as EventListener);
      element.removeEventListener('touchend', handleTouchEnd as EventListener);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { elementRef };
};
```

**Key Concepts:**
- `useRef` - Stores values that persist across renders
- `useCallback` - Memoizes functions (prevents recreation)
- `useEffect` - Runs side effects (like adding event listeners)
- `passive: true` - Improves scroll performance
- `passive: false` - Allows `preventDefault()` to work

---

# 5. LAYOUT COMPONENTS

## 5.1 src/components/layout/NexusLayout.tsx - The Main Wrapper

```tsx
import { ReactNode } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { LeftDrawer } from './LeftDrawer';
import { RightDrawer } from './RightDrawer';
import { TopDrawer } from './TopDrawer';
import { Taskbar } from './Taskbar';
import { useSwipeGestures } from '@/hooks/useSwipeGestures';

// ReactNode means "any valid React child" (elements, strings, etc.)
interface NexusLayoutProps {
  children: ReactNode;
}

export const NexusLayout = ({ children }: NexusLayoutProps) => {
  // Get state and actions from the store
  const { 
    leftDrawerOpen, 
    rightDrawerOpen, 
    topDrawerOpen, 
    closeAllDrawers,
    toggleLeftDrawer,
    toggleRightDrawer,
    toggleTopDrawer,
  } = useAppStore();

  // Check if ANY drawer is open
  const anyDrawerOpen = leftDrawerOpen || rightDrawerOpen || topDrawerOpen;

  // Initialize swipe gesture detection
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
      
      {/* ===== BACKGROUND GRADIENT MESH ===== */}
      {/* These create the ambient glow effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-[80px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px]" />
      </div>

      {/* ===== EDGE SWIPE INDICATORS ===== */}
      {/* Visual hints showing where to swipe */}
      <div className="fixed left-0 top-1/2 -translate-y-1/2 w-1 h-20 bg-gradient-to-b from-transparent via-primary/30 to-transparent rounded-r-full opacity-30 pointer-events-none" />
      <div className="fixed right-0 top-1/2 -translate-y-1/2 w-1 h-20 bg-gradient-to-b from-transparent via-secondary/30 to-transparent rounded-l-full opacity-30 pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 h-1 w-20 bg-gradient-to-r from-transparent via-accent/30 to-transparent rounded-b-full opacity-30 pointer-events-none" />

      {/* ===== OVERLAY (when drawer is open) ===== */}
      {/* Darkens background and closes drawer on click */}
      {anyDrawerOpen && (
        <div 
          className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={closeAllDrawers}
        />
      )}

      {/* ===== DRAWERS ===== */}
      <LeftDrawer />
      <RightDrawer />
      <TopDrawer />

      {/* ===== MAIN CONTENT ===== */}
      <main 
        className="relative h-full pb-16 overflow-auto hide-scrollbar"
        style={{ paddingBottom: 'calc(var(--taskbar-height) + 16px)' }}
      >
        {children}
      </main>

      {/* ===== TASKBAR ===== */}
      <Taskbar />
    </div>
  );
};
```

---

## 5.2 src/components/layout/LeftDrawer.tsx - AI Hub Drawer

```tsx
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';  // Utility for combining class names
import { AIChat } from '../ai/AIChat';
import { ImageGenerator } from '../ai/ImageGenerator';
import { MusicGenerator } from '../ai/MusicGenerator';
import { MessageSquare, Image, Music, X } from 'lucide-react';

export const LeftDrawer = () => {
  const { leftDrawerOpen, toggleLeftDrawer, activeAITab, setActiveAITab } = useAppStore();

  // Tab configuration array
  const tabs = [
    { id: 'chat' as const, icon: MessageSquare, label: 'Chat' },
    { id: 'image' as const, icon: Image, label: 'Image' },
    { id: 'music' as const, icon: Music, label: 'Music' },
  ];

  return (
    // cn() combines classes, conditionally adds 'open' class
    <div className={cn('drawer drawer-left', leftDrawerOpen && 'open')}>
      
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <h2 className="text-lg font-semibold gradient-text font-display tracking-wider">AI HUB</h2>
        <button 
          onClick={toggleLeftDrawer}
          className="p-2 rounded-lg glass-hover"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* ===== TAB NAVIGATION ===== */}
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

      {/* ===== CONTENT (renders active tab) ===== */}
      <div className="flex-1 overflow-hidden">
        {activeAITab === 'chat' && <AIChat />}
        {activeAITab === 'image' && <ImageGenerator />}
        {activeAITab === 'music' && <MusicGenerator />}
      </div>
    </div>
  );
};
```

---

## 5.3 src/components/layout/RightDrawer.tsx - Social Drawer

```tsx
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { X, Twitter, Instagram, Youtube, MessageCircle, Share2, Heart, Users } from 'lucide-react';

// Static data for social platforms
const socialPlatforms = [
  { id: 'twitter', name: 'Twitter/X', icon: Twitter, color: 'hsl(200 100% 50%)' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'hsl(340 80% 55%)' },
  { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'hsl(0 100% 50%)' },
  { id: 'discord', name: 'Discord', icon: MessageCircle, color: 'hsl(235 85% 65%)' },
];

// Mock activity data
const recentActivity = [
  { id: 1, platform: 'twitter', content: 'Just posted a new update!', likes: 42, time: '2m ago' },
  { id: 2, platform: 'instagram', content: 'New story available', likes: 128, time: '15m ago' },
  { id: 3, platform: 'youtube', content: 'New video uploaded', likes: 1.2, time: '1h ago' },
];

export const RightDrawer = () => {
  const { rightDrawerOpen, toggleRightDrawer } = useAppStore();

  return (
    <div className={cn('drawer drawer-right', rightDrawerOpen && 'open')}>
      
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <button 
          onClick={toggleRightDrawer}
          className="p-2 rounded-lg glass-hover"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold gradient-text font-display tracking-wider">SOCIAL</h2>
      </div>

      {/* ===== QUICK SHARE BUTTON ===== */}
      <div className="p-4 border-b border-border/50">
        <button className="w-full btn-neon flex items-center justify-center gap-2">
          <Share2 className="w-5 h-5" />
          <span>Quick Share</span>
        </button>
      </div>

      {/* ===== PLATFORM CONNECTIONS ===== */}
      <div className="p-4 border-b border-border/50">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Connected Platforms</h3>
        <div className="grid grid-cols-2 gap-2">
          {socialPlatforms.map((platform) => (
            <button
              key={platform.id}
              className="flex items-center gap-2 p-3 rounded-xl glass-hover"
              style={{ borderColor: `${platform.color}30` }}
            >
              <platform.icon className="w-5 h-5" style={{ color: platform.color }} />
              <span className="text-sm">{platform.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="p-4 border-b border-border/50">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Today's Stats</h3>
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col items-center p-3 rounded-xl glass">
            <Heart className="w-5 h-5 text-accent mb-1" />
            <span className="text-lg font-bold">2.4K</span>
            <span className="text-xs text-muted-foreground">Likes</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl glass">
            <Users className="w-5 h-5 text-primary mb-1" />
            <span className="text-lg font-bold">156</span>
            <span className="text-xs text-muted-foreground">New</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl glass">
            <Share2 className="w-5 h-5 text-secondary mb-1" />
            <span className="text-lg font-bold">89</span>
            <span className="text-xs text-muted-foreground">Shares</span>
          </div>
        </div>
      </div>

      {/* ===== RECENT ACTIVITY ===== */}
      <div className="flex-1 p-4 overflow-auto hide-scrollbar">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="p-3 rounded-xl glass-hover">
              <p className="text-sm mb-1">{activity.content}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{activity.platform}</span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {typeof activity.likes === 'number' && activity.likes >= 1000 
                    ? `${activity.likes}K` 
                    : activity.likes}
                </span>
                <span>{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

---

## 5.4 src/components/layout/TopDrawer.tsx - Apps Grid Drawer

```tsx
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { 
  X, Camera, Calculator, Calendar, Clock, Settings, 
  FileText, Music, Video, Image, Globe, Terminal, 
  Folder, Cloud, Wifi, Bluetooth 
} from 'lucide-react';

// App definitions with icons and colors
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

// Quick settings toggles
const quickSettings = [
  { id: 'wifi', name: 'Wi-Fi', icon: Wifi, active: true },
  { id: 'bluetooth', name: 'Bluetooth', icon: Bluetooth, active: false },
  { id: 'settings', name: 'Settings', icon: Settings, active: false },
];

export const TopDrawer = () => {
  const { topDrawerOpen, toggleTopDrawer, setActiveApp, closeAllDrawers } = useAppStore();

  // Handle app click - set active and close drawer
  const handleAppClick = (appId: string) => {
    setActiveApp(appId);
    closeAllDrawers();
  };

  return (
    <div className={cn('drawer drawer-top', topDrawerOpen && 'open')}>
      
      {/* ===== HEADER WITH QUICK SETTINGS ===== */}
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

      {/* ===== APP GRID ===== */}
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
                style={{ backgroundColor: `${app.color}20` }}  // 20 = 20% opacity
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

      {/* ===== DRAG HANDLE ===== */}
      <div className="flex justify-center py-2">
        <div className="w-12 h-1 rounded-full bg-muted-foreground/30" />
      </div>
    </div>
  );
};
```

---

## 5.5 src/components/layout/Taskbar.tsx - Bottom Navigation

```tsx
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';
import { 
  Sparkles, Share2, ChevronUp, Trash2, 
  Globe, Folder, MemoryStick, HardDrive,
  Plus
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';  // Import ALL icons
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

  // Dynamic icon getter - looks up icon by name
  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon || Globe;  // Fallback to Globe if not found
  };

  const handleClearCache = () => {
    clearCache();
    toast.success('Cache cleared! Freed 156MB');
  };

  return (
    <div className="taskbar z-50">
      
      {/* ===== LEFT: AI TRIGGER ===== */}
      <button 
        onClick={toggleLeftDrawer}
        className="app-icon-small animate-pulse-glow"
      >
        <Sparkles className="w-5 h-5 text-primary" />
      </button>

      {/* ===== CENTER: PINNED APPS ===== */}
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
              {/* Active indicator dot */}
              <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-primary opacity-50" />
            </button>
          );
        })}
        
        {/* Add app button */}
        <button className="app-icon-small border border-dashed border-muted-foreground/30">
          <Plus className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* ===== RIGHT: SYSTEM INFO ===== */}
      <div className="flex items-center gap-2">
        
        {/* RAM/Cache indicator (hidden on mobile) */}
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
```

---

# 6. AI FEATURE COMPONENTS

## 6.1 src/components/ai/AIChat.tsx - Chat with Ollama

```tsx
import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, MicOff, Trash2, Loader2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/stores/useAppStore';
import { useOllama, OllamaMessage } from '@/hooks/useOllama';
import { toast } from 'sonner';

// Available Ollama models
const AVAILABLE_MODELS = [
  'llama3.2',
  'llama3.1',
  'mistral',
  'phi3',
  'gemma2',
  'qwen2.5',
];

export const AIChat = () => {
  // Component state
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedModel, setSelectedModel] = useState('llama3.2');
  const [showModelSelect, setShowModelSelect] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  
  // Ref for auto-scrolling to bottom
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Global state from store
  const { aiMessages, addAIMessage, isAILoading, setAILoading, clearAIMessages } = useAppStore();
  
  // Ollama hook
  const { streamChat, error } = useOllama();

  // Auto-scroll when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [aiMessages, streamingContent]);

  // Handle sending a message
  const handleSend = async () => {
    if (!input.trim() || isAILoading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to store
    addAIMessage({
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    });

    setAILoading(true);
    setStreamingContent('');

    // Build message history for context
    const messages: OllamaMessage[] = [
      { role: 'system', content: 'You are a helpful AI assistant running on NexusOS. Be concise and helpful.' },
      ...aiMessages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: userMessage },
    ];

    let fullResponse = '';

    try {
      // Stream the response
      await streamChat(
        messages,
        selectedModel,
        (token) => {
          // Called for each token
          fullResponse += token;
          setStreamingContent(fullResponse);
        },
        () => {
          // Called when complete
          addAIMessage({
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: fullResponse,
            timestamp: new Date(),
          });
          setStreamingContent('');
          setAILoading(false);
        }
      );
    } catch (err) {
      console.error('Chat error:', err);
      toast.error('Failed to connect to Ollama. Make sure it\'s running on port 11434.');
      setAILoading(false);
      setStreamingContent('');
    }
  };

  // Toggle voice input (placeholder)
  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      toast.info('Voice input activated');
    }
  };

  return (
    <div className="flex flex-col h-full">
      
      {/* ===== MODEL SELECTOR ===== */}
      <div className="px-4 py-2 border-b border-border/50">
        <button
          onClick={() => setShowModelSelect(!showModelSelect)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-hover text-sm"
        >
          <Settings className="w-4 h-4" />
          <span className="text-muted-foreground">Model:</span>
          <span className="text-primary font-medium">{selectedModel}</span>
        </button>
        
        {/* Model dropdown */}
        {showModelSelect && (
          <div className="mt-2 p-2 rounded-lg glass grid grid-cols-2 gap-1">
            {AVAILABLE_MODELS.map((model) => (
              <button
                key={model}
                onClick={() => {
                  setSelectedModel(model);
                  setShowModelSelect(false);
                }}
                className={cn(
                  'px-3 py-1.5 rounded text-xs font-medium transition-all',
                  selectedModel === model
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:bg-muted/50'
                )}
              >
                {model}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===== MESSAGES AREA ===== */}
      <div className="flex-1 overflow-auto p-4 space-y-4 hide-scrollbar">
        
        {/* Empty state */}
        {aiMessages.length === 0 && !streamingContent ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4 neon-glow">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">NexusOS AI</h3>
            <p className="text-sm text-muted-foreground max-w-[200px]">
              Powered by your local Ollama server. Start chatting!
            </p>
            <p className="text-xs text-muted-foreground/60 mt-2">
              Model: {selectedModel}
            </p>
          </div>
        ) : (
          <>
            {/* Render messages */}
            {aiMessages.map((message, index) => (
              <div
                key={message.id || index}
                className={cn(
                  'flex',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2.5',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'glass rounded-bl-md'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <span className="text-[10px] opacity-60 mt-1 block">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {/* Streaming response (shows while AI is typing) */}
            {streamingContent && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl px-4 py-2.5 glass rounded-bl-md">
                  <p className="text-sm whitespace-pre-wrap">{streamingContent}</p>
                  {/* Blinking cursor */}
                  <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
                </div>
              </div>
            )}
            
            {/* Loading indicator */}
            {isAILoading && !streamingContent && (
              <div className="flex justify-start">
                <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              </div>
            )}
            
            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </>
        )}

        {/* Error display */}
        {error && (
          <div className="text-center py-2">
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        {/* Clear chat button */}
        {aiMessages.length > 0 && (
          <button
            onClick={clearAIMessages}
            className="flex items-center gap-2 mx-auto text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Clear chat
          </button>
        )}
      </div>

      {/* ===== INPUT AREA ===== */}
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-2">
          
          {/* Voice button */}
          <button
            onClick={toggleVoice}
            className={cn(
              'p-2.5 rounded-xl transition-all',
              isListening ? 'bg-destructive text-destructive-foreground animate-pulse' : 'glass-hover'
            )}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          
          {/* Text input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Message NexusOS AI..."
            className="flex-1 input-glass"
            disabled={isAILoading}
          />
          
          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!input.trim() || isAILoading}
            className={cn(
              'p-2.5 rounded-xl transition-all',
              input.trim() && !isAILoading
                ? 'btn-neon'
                : 'glass opacity-50 cursor-not-allowed'
            )}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## 6.2 src/components/ai/ImageGenerator.tsx

```tsx
import { useState } from 'react';
import { Image, Wand2, Download, RefreshCw, Sparkles, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useOllama } from '@/hooks/useOllama';

// Style presets for image generation
const stylePresets = [
  { id: 'photorealistic', name: 'Photorealistic', emoji: '📷' },
  { id: 'anime', name: 'Anime', emoji: '🎨' },
  { id: 'digital-art', name: 'Digital Art', emoji: '💻' },
  { id: '3d-render', name: '3D Render', emoji: '🎮' },
  { id: 'oil-painting', name: 'Oil Painting', emoji: '🖼️' },
  { id: 'pixel-art', name: 'Pixel Art', emoji: '👾' },
];

// Type for generated prompts
interface GeneratedPrompt {
  id: string;
  original: string;
  enhanced: string;
  style: string;
  timestamp: Date;
}

export const ImageGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('digital-art');
  const [generatedPrompts, setGeneratedPrompts] = useState<GeneratedPrompt[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const { generateImagePrompt, isLoading } = useOllama();

  // Generate enhanced prompt
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    try {
      const enhanced = await generateImagePrompt(prompt, selectedStyle);
      
      const newPrompt: GeneratedPrompt = {
        id: Date.now().toString(),
        original: prompt,
        enhanced,
        style: selectedStyle,
        timestamp: new Date(),
      };
      
      // Add to beginning of array (newest first)
      setGeneratedPrompts(prev => [newPrompt, ...prev]);
      toast.success('Enhanced prompt generated!');
    } catch (err) {
      toast.error('Failed to generate. Check Ollama connection.');
    }
  };

  // Copy to clipboard
  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="flex flex-col h-full p-4">
      
      {/* ===== PROMPT INPUT ===== */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your image... (e.g., 'A futuristic city at sunset with flying cars')"
            className="w-full input-glass min-h-[80px] resize-none pr-10"
            disabled={isLoading}
          />
          <Wand2 className="absolute right-3 top-3 w-5 h-5 text-muted-foreground" />
        </div>

        {/* ===== STYLE PRESETS ===== */}
        <div className="flex flex-wrap gap-2">
          {stylePresets.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                selectedStyle === style.id
                  ? 'bg-primary/20 text-primary border border-primary/30 neon-glow-subtle'
                  : 'glass-hover'
              )}
            >
              <span className="mr-1">{style.emoji}</span>
              {style.name}
            </button>
          ))}
        </div>
      </div>

      {/* ===== GENERATE BUTTON ===== */}
      <button
        onClick={handleGenerate}
        disabled={isLoading || !prompt.trim()}
        className={cn(
          'w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 mb-4',
          isLoading || !prompt.trim()
            ? 'glass opacity-50 cursor-not-allowed'
            : 'btn-neon'
        )}
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Enhance Prompt
          </>
        )}
      </button>

      {/* Info text */}
      <p className="text-xs text-muted-foreground text-center mb-4">
        AI will enhance your prompt for use with Stable Diffusion, DALL-E, or Midjourney
      </p>

      {/* ===== RESULTS ===== */}
      <div className="flex-1 overflow-auto hide-scrollbar space-y-3">
        {generatedPrompts.length > 0 ? (
          generatedPrompts.map((item) => (
            <div key={item.id} className="glass rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {stylePresets.find(s => s.id === item.style)?.emoji} {item.style}
                </span>
                <span className="text-[10px] text-muted-foreground/60">
                  {item.timestamp.toLocaleTimeString()}
                </span>
              </div>
              
              <p className="text-xs text-muted-foreground italic">
                Original: "{item.original}"
              </p>
              
              <div className="relative">
                <p className="text-sm pr-8">{item.enhanced}</p>
                <button
                  onClick={() => copyToClipboard(item.enhanced, item.id)}
                  className="absolute top-0 right-0 p-1.5 rounded-lg glass-hover"
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4 neon-glow">
              <Image className="w-8 h-8 text-accent" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your enhanced prompts will appear here
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Copy them to use in your favorite image generator
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
```

---

## 6.3 src/components/ai/MusicGenerator.tsx

```tsx
import { useState } from 'react';
import { Music, RefreshCw, Sparkles, Copy, Check, FileText, Guitar, ListMusic } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useOllama } from '@/hooks/useOllama';

// Genre presets
const genrePresets = [
  { id: 'pop', name: 'Pop', emoji: '🎤' },
  { id: 'rock', name: 'Rock', emoji: '🎸' },
  { id: 'electronic', name: 'Electronic', emoji: '🎹' },
  { id: 'hip-hop', name: 'Hip Hop', emoji: '🎧' },
  { id: 'jazz', name: 'Jazz', emoji: '🎷' },
  { id: 'classical', name: 'Classical', emoji: '🎻' },
];

// Output type options
const outputTypes = [
  { id: 'lyrics', name: 'Lyrics', icon: FileText },
  { id: 'chords', name: 'Chords', icon: Guitar },
  { id: 'structure', name: 'Structure', icon: ListMusic },
];

// Type for generated content
interface GeneratedContent {
  id: string;
  prompt: string;
  content: string;
  genre: string;
  type: 'lyrics' | 'chords' | 'structure';
  timestamp: Date;
}

export const MusicGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('pop');
  const [selectedType, setSelectedType] = useState<'lyrics' | 'chords' | 'structure'>('lyrics');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const { generateMusic, isLoading } = useOllama();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    try {
      const content = await generateMusic(prompt, selectedGenre, selectedType);
      
      const newContent: GeneratedContent = {
        id: Date.now().toString(),
        prompt,
        content,
        genre: selectedGenre,
        type: selectedType,
        timestamp: new Date(),
      };
      
      setGeneratedContent(prev => [newContent, ...prev]);
      toast.success(`${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} generated!`);
    } catch (err) {
      toast.error('Failed to generate. Check Ollama connection.');
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="flex flex-col h-full p-4">
      
      {/* ===== PROMPT INPUT ===== */}
      <div className="space-y-3 mb-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your song... (e.g., 'An upbeat summer anthem about freedom')"
          className="w-full input-glass min-h-[60px] resize-none"
          disabled={isLoading}
        />

        {/* ===== OUTPUT TYPE SELECTOR ===== */}
        <div className="flex gap-2">
          {outputTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id as 'lyrics' | 'chords' | 'structure')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all',
                selectedType === type.id
                  ? 'bg-primary/20 text-primary border border-primary/30 neon-glow-subtle'
                  : 'glass-hover'
              )}
            >
              <type.icon className="w-4 h-4" />
              {type.name}
            </button>
          ))}
        </div>

        {/* ===== GENRE PRESETS ===== */}
        <div className="flex flex-wrap gap-2">
          {genrePresets.map((genre) => (
            <button
              key={genre.id}
              onClick={() => setSelectedGenre(genre.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                selectedGenre === genre.id
                  ? 'bg-secondary/20 text-secondary border border-secondary/30'
                  : 'glass-hover'
              )}
            >
              <span className="mr-1">{genre.emoji}</span>
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      {/* ===== GENERATE BUTTON ===== */}
      <button
        onClick={handleGenerate}
        disabled={isLoading || !prompt.trim()}
        className={cn(
          'w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 mb-4',
          isLoading || !prompt.trim()
            ? 'glass opacity-50 cursor-not-allowed'
            : 'btn-neon'
        )}
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate {outputTypes.find(t => t.id === selectedType)?.name}
          </>
        )}
      </button>

      {/* ===== RESULTS ===== */}
      <div className="flex-1 overflow-auto hide-scrollbar space-y-3">
        {generatedContent.length > 0 ? (
          generatedContent.map((item) => (
            <div key={item.id} className="glass rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {genrePresets.find(g => g.id === item.genre)?.emoji} {item.genre}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                    {item.type}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(item.content, item.id)}
                  className="p-1.5 rounded-lg glass-hover"
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              <p className="text-xs text-muted-foreground italic">
                "{item.prompt}"
              </p>
              
              <div className="bg-background/30 rounded-lg p-3 max-h-[200px] overflow-auto hide-scrollbar">
                <pre className="text-sm whitespace-pre-wrap font-mono">{item.content}</pre>
              </div>
              
              <span className="text-[10px] text-muted-foreground/60">
                {item.timestamp.toLocaleTimeString()}
              </span>
            </div>
          ))
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-4 neon-glow">
              <Music className="w-8 h-8 text-secondary" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your generated music content will appear here
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Create lyrics, chord progressions, or song structures
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
```

---

# 7. STYLING SYSTEM (CSS + TAILWIND)

## 7.1 src/index.css - The Complete Design System

```css
/* Import Tailwind's base, component, and utility layers */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* NexusOS - Glassmorphic Android-style Design System */

/* ============================================
   BASE LAYER - CSS Variables & Root Styles
   ============================================ */

@layer base {
  :root {
    /* ===== CORE COLOR PALETTE ===== */
    /* Format: H S L (without commas) for Tailwind compatibility */
    
    /* Deep space background */
    --background: 230 25% 8%;
    --foreground: 210 40% 98%;

    /* Cards and elevated surfaces */
    --card: 230 20% 12%;
    --card-foreground: 210 40% 98%;

    /* Popovers, dropdowns, menus */
    --popover: 230 20% 10%;
    --popover-foreground: 210 40% 98%;

    /* PRIMARY: Neon cyan - main interactive color */
    --primary: 185 100% 50%;
    --primary-foreground: 230 25% 8%;

    /* SECONDARY: Electric purple - accent color */
    --secondary: 270 80% 60%;
    --secondary-foreground: 210 40% 98%;

    /* MUTED: Subtle glass surfaces */
    --muted: 230 20% 18%;
    --muted-foreground: 210 20% 70%;

    /* ACCENT: Hot pink - highlights */
    --accent: 330 90% 60%;
    --accent-foreground: 210 40% 98%;

    /* DESTRUCTIVE: Errors, warnings */
    --destructive: 0 84% 60%;
    --destructive-foreground: 210 40% 98%;

    /* Borders and inputs */
    --border: 230 20% 25%;
    --input: 230 20% 20%;
    --ring: 185 100% 50%;

    /* Border radius */
    --radius: 1rem;

    /* ===== GLASSMORPHISM TOKENS ===== */
    --glass-bg: 230 25% 12% / 0.6;          /* Semi-transparent background */
    --glass-border: 210 40% 98% / 0.1;       /* Subtle white border */
    --glass-blur: 20px;                       /* Blur amount */
    --glass-glow: 185 100% 50% / 0.2;        /* Cyan glow */

    /* ===== GRADIENTS ===== */
    --gradient-primary: linear-gradient(135deg, hsl(185 100% 50%), hsl(270 80% 60%));
    --gradient-accent: linear-gradient(135deg, hsl(330 90% 60%), hsl(270 80% 60%));
    --gradient-dark: linear-gradient(180deg, hsl(230 25% 8%), hsl(230 25% 4%));

    /* ===== SHADOWS ===== */
    --shadow-glow: 0 0 40px hsl(185 100% 50% / 0.3);
    --shadow-soft: 0 8px 32px hsl(230 25% 4% / 0.5);
    --shadow-inset: inset 0 1px 0 hsl(210 40% 98% / 0.1);

    /* ===== NEON GLOW SHADOWS ===== */
    /* Multi-layered glow effect */
    --neon-cyan: 0 0 10px hsl(185 100% 50% / 0.5), 
                 0 0 20px hsl(185 100% 50% / 0.3), 
                 0 0 40px hsl(185 100% 50% / 0.2);
    --neon-purple: 0 0 10px hsl(270 80% 60% / 0.5), 
                   0 0 20px hsl(270 80% 60% / 0.3), 
                   0 0 40px hsl(270 80% 60% / 0.2);
    --neon-pink: 0 0 10px hsl(330 90% 60% / 0.5), 
                 0 0 20px hsl(330 90% 60% / 0.3), 
                 0 0 40px hsl(330 90% 60% / 0.2);

    /* ===== SIDEBAR ===== */
    --sidebar-background: 230 25% 10%;
    --sidebar-foreground: 210 40% 98%;
    --sidebar-primary: 185 100% 50%;
    --sidebar-primary-foreground: 230 25% 8%;
    --sidebar-accent: 270 80% 60%;
    --sidebar-accent-foreground: 210 40% 98%;
    --sidebar-border: 230 20% 20%;
    --sidebar-ring: 185 100% 50%;

    /* ===== SEMANTIC COLORS ===== */
    --success: 150 80% 45%;
    --warning: 45 100% 55%;
    --info: 200 100% 55%;

    /* ===== LAYOUT ===== */
    --taskbar-bg: 230 25% 6%;
    --taskbar-height: 60px;
  }

  /* Dark mode (already dark by default) */
  .dark {
    /* Already dark theme by default */
  }
}

/* ===== GLOBAL ELEMENT STYLES ===== */
@layer base {
  /* Apply border color to all elements */
  * {
    @apply border-border;
  }

  /* Body styling */
  body {
    @apply bg-background text-foreground antialiased;
    font-family: 'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif;
    overflow: hidden;
    /* Prevent pull-to-refresh on mobile */
    overscroll-behavior: none;
  }

  /* Hide scrollbars but allow scrolling */
  .hide-scrollbar {
    -ms-overflow-style: none;      /* IE/Edge */
    scrollbar-width: none;          /* Firefox */
  }
  .hide-scrollbar::-webkit-scrollbar {
    display: none;                  /* Chrome/Safari/Opera */
  }
}

/* ============================================
   COMPONENTS LAYER - Reusable CSS Classes
   ============================================ */

@layer components {
  
  /* ===== GLASSMORPHISM BASE ===== */
  .glass {
    background: hsl(var(--glass-bg));
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur)); /* Safari */
    border: 1px solid hsl(var(--glass-border));
    box-shadow: var(--shadow-inset), var(--shadow-soft);
  }

  /* Glass with hover effect */
  .glass-hover {
    @apply glass transition-all duration-300;
  }
  .glass-hover:hover {
    background: hsl(230 25% 15% / 0.7);
    border-color: hsl(185 100% 50% / 0.3);
    box-shadow: var(--shadow-glow), var(--shadow-inset);
  }

  /* ===== NEON GLOW EFFECTS ===== */
  .neon-glow {
    box-shadow: var(--neon-cyan);
  }

  .neon-glow-purple {
    box-shadow: var(--neon-purple);
  }

  .neon-glow-pink {
    box-shadow: var(--neon-pink);
  }

  .neon-glow-subtle {
    box-shadow: 0 0 8px hsl(185 100% 50% / 0.3);
  }

  /* ===== ANIMATED NEON BORDER ===== */
  @keyframes neon-border-pulse {
    0%, 100% {
      box-shadow: 
        inset 0 0 10px hsl(185 100% 50% / 0.1),
        0 0 10px hsl(185 100% 50% / 0.3),
        0 0 20px hsl(185 100% 50% / 0.2);
      border-color: hsl(185 100% 50% / 0.4);
    }
    50% {
      box-shadow: 
        inset 0 0 15px hsl(185 100% 50% / 0.2),
        0 0 20px hsl(185 100% 50% / 0.5),
        0 0 40px hsl(270 80% 60% / 0.3),
        0 0 60px hsl(185 100% 50% / 0.2);
      border-color: hsl(185 100% 50% / 0.6);
    }
  }

  .neon-border-animated {
    animation: neon-border-pulse 2s ease-in-out infinite;
  }

  /* ===== TEXT GLOW ===== */
  .text-glow {
    text-shadow: 0 0 20px hsl(185 100% 50% / 0.5), 0 0 40px hsl(185 100% 50% / 0.3);
  }

  .text-glow-accent {
    text-shadow: 0 0 20px hsl(330 90% 60% / 0.5), 0 0 40px hsl(330 90% 60% / 0.3);
  }

  /* ===== GRADIENT TEXT ===== */
  .gradient-text {
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  /* ===== DRAWER STYLES ===== */
  .drawer {
    @apply fixed glass transition-transform duration-300 ease-out z-50;
  }

  /* Left drawer (AI Hub) */
  .drawer-left {
    @apply left-0 top-0 h-full w-80 -translate-x-full;
    border-right: 1px solid hsl(185 100% 50% / 0.2);
  }
  .drawer-left.open {
    @apply translate-x-0;
    animation: neon-border-pulse 2s ease-in-out infinite;
  }

  /* Right drawer (Social) */
  .drawer-right {
    @apply right-0 top-0 h-full w-80 translate-x-full;
    border-left: 1px solid hsl(270 80% 60% / 0.2);
  }
  .drawer-right.open {
    @apply translate-x-0;
    box-shadow: 
      inset 0 0 10px hsl(270 80% 60% / 0.1),
      -10px 0 30px hsl(270 80% 60% / 0.2);
  }

  /* Top drawer (Apps) */
  .drawer-top {
    @apply top-0 left-0 right-0 h-96 -translate-y-full;
    border-bottom: 1px solid hsl(330 90% 60% / 0.2);
  }
  .drawer-top.open {
    @apply translate-y-0;
    box-shadow: 
      inset 0 0 10px hsl(330 90% 60% / 0.1),
      0 10px 30px hsl(330 90% 60% / 0.2);
  }

  /* ===== TASKBAR ===== */
  .taskbar {
    @apply fixed bottom-0 left-0 right-0 glass flex items-center justify-between px-4;
    height: var(--taskbar-height);
    background: hsl(var(--taskbar-bg));
    border-top: 1px solid hsl(185 100% 50% / 0.3);
    box-shadow: 
      0 -2px 20px hsl(185 100% 50% / 0.2),
      0 -5px 40px hsl(270 80% 60% / 0.1);
  }

  /* ===== APP ICONS ===== */
  .app-icon {
    @apply relative flex flex-col items-center justify-center p-3 rounded-2xl glass-hover cursor-pointer;
    width: 72px;
    height: 72px;
  }

  .app-icon-small {
    @apply relative flex items-center justify-center p-2 rounded-xl glass-hover cursor-pointer;
    width: 44px;
    height: 44px;
  }

  .app-icon-small:active {
    transform: scale(0.95);
    box-shadow: var(--neon-cyan);
  }

  /* ===== ANIMATIONS ===== */
  
  /* Pulse glow for AI processing */
  @keyframes pulse-glow {
    0%, 100% {
      box-shadow: 0 0 20px hsl(185 100% 50% / 0.3);
    }
    50% {
      box-shadow: 0 0 40px hsl(185 100% 50% / 0.6), 0 0 60px hsl(270 80% 60% / 0.3);
    }
  }

  .animate-pulse-glow {
    animation: pulse-glow 2s ease-in-out infinite;
  }

  /* Floating animation */
  @keyframes float {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-10px);
    }
  }

  .animate-float {
    animation: float 3s ease-in-out infinite;
  }

  /* Shimmer loading effect */
  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  .shimmer {
    background: linear-gradient(
      90deg,
      hsl(230 25% 15%) 0%,
      hsl(230 25% 25%) 50%,
      hsl(230 25% 15%) 100%
    );
    background-size: 200% 100%;
    animation: shimmer 2s infinite;
  }

  /* Scanning line effect */
  @keyframes scan-line {
    0% {
      transform: translateY(-100%);
    }
    100% {
      transform: translateY(100%);
    }
  }

  .scan-line {
    @apply absolute inset-0 overflow-hidden pointer-events-none;
  }
  .scan-line::after {
    content: '';
    @apply absolute left-0 right-0 h-[2px];
    background: linear-gradient(90deg, transparent, hsl(185 100% 50% / 0.5), transparent);
    animation: scan-line 3s linear infinite;
  }

  /* ===== INPUT STYLING ===== */
  .input-glass {
    @apply glass rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all;
  }

  .input-glass:focus {
    box-shadow: 0 0 20px hsl(185 100% 50% / 0.3), inset 0 0 10px hsl(185 100% 50% / 0.1);
  }

  /* ===== BUTTON VARIANTS ===== */
  .btn-neon {
    @apply relative overflow-hidden rounded-xl px-6 py-3 font-medium transition-all duration-300;
    background: var(--gradient-primary);
    color: hsl(var(--primary-foreground));
    box-shadow: 0 0 20px hsl(185 100% 50% / 0.3);
  }
  .btn-neon:hover {
    box-shadow: 0 0 30px hsl(185 100% 50% / 0.5), 0 0 60px hsl(270 80% 60% / 0.3);
    transform: translateY(-2px);
  }
  .btn-neon:active {
    transform: translateY(0) scale(0.98);
  }

  .btn-glass {
    @apply glass-hover rounded-xl px-6 py-3 font-medium;
  }

  /* ===== AI PROCESSING INDICATOR ===== */
  @keyframes ai-thinking {
    0%, 100% {
      opacity: 0.5;
      transform: scale(1);
    }
    50% {
      opacity: 1;
      transform: scale(1.05);
    }
  }

  .ai-processing {
    animation: ai-thinking 1.5s ease-in-out infinite;
    box-shadow: var(--neon-cyan);
  }
}

/* ============================================
   PWA SAFE AREAS
   ============================================ */

/* Handle notch/home indicator on modern phones */
@supports (padding: env(safe-area-inset-bottom)) {
  .taskbar {
    padding-bottom: env(safe-area-inset-bottom);
    height: calc(var(--taskbar-height) + env(safe-area-inset-bottom));
  }
}

/* ============================================
   TOUCH FEEDBACK
   ============================================ */

/* Optimize for touch devices */
@media (pointer: coarse) {
  .glass-hover:active {
    transform: scale(0.98);
    transition: transform 0.1s;
  }
  
  .btn-neon:active {
    transform: scale(0.96);
  }
}
```

---

## 7.2 tailwind.config.ts - Tailwind Configuration

```typescript
import type { Config } from "tailwindcss";

export default {
  // Enable dark mode via CSS class
  darkMode: ["class"],
  
  // Files to scan for Tailwind classes
  content: [
    "./pages/**/*.{ts,tsx}", 
    "./components/**/*.{ts,tsx}", 
    "./app/**/*.{ts,tsx}", 
    "./src/**/*.{ts,tsx}"
  ],
  
  // No class prefix
  prefix: "",
  
  theme: {
    // Container settings
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    
    // Extend default theme
    extend: {
      // Custom fonts
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],  // Futuristic headings
      },
      
      // Colors from CSS variables
      // hsl(var(--xxx)) lets us use CSS variables with Tailwind
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        info: "hsl(var(--info))",
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      
      // Border radius values
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      
      // Keyframe animations
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px hsl(185 100% 50% / 0.3)" },
          "50%": { boxShadow: "0 0 40px hsl(185 100% 50% / 0.6), 0 0 60px hsl(270 80% 60% / 0.3)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      
      // Animation classes
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
      },
    },
  },
  
  // Plugins
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
```

---

# 8. CONFIGURATION FILES

## 8.1 vite.config.ts - Build Tool Configuration

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";  // React with SWC (fast compiler)
import path from "path";
import { componentTagger } from "lovable-tagger";  // Lovable-specific plugin

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",         // Listen on all network interfaces
    port: 8080,         // Development server port
  },
  plugins: [
    react(),            // React support
    mode === "development" && componentTagger()  // Only in dev mode
  ].filter(Boolean),    // Remove falsy values from array
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),  // @ = src folder
    },
  },
}));
```

**The `@` alias:** Instead of `../../../components/Button`, you can write `@/components/Button`

---

## 8.2 src/lib/utils.ts - Utility Functions

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Combine class names intelligently
// - clsx: Handles conditional classes
// - twMerge: Resolves Tailwind conflicts (e.g., "p-4 p-2" becomes "p-2")
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage examples:
// cn("p-4", "text-red-500")           → "p-4 text-red-500"
// cn("p-4", condition && "font-bold") → "p-4 font-bold" (if condition is true)
// cn("p-4 p-2")                        → "p-2" (twMerge resolves conflict)
```

---

# 9. PWA (PROGRESSIVE WEB APP) FILES

## 9.1 public/manifest.json - PWA Configuration

```json
{
  "name": "NexusOS",
  "short_name": "NexusOS",
  "description": "AI-powered creative hub with local Ollama integration",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0b14",
  "theme_color": "#00d4ff",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/favicon.ico",
      "sizes": "64x64 32x32 24x24 16x16",
      "type": "image/x-icon"
    }
  ],
  "categories": ["productivity", "utilities", "entertainment"]
}
```

**Key Properties:**
- `display: standalone` - Makes it look like a native app (no browser UI)
- `theme_color` - Colors the status bar on Android
- `start_url` - Where the app starts when opened
- `orientation` - Preferred screen orientation

---

## 9.2 public/sw.js - Service Worker

```javascript
// Service Worker for NexusOS PWA
// Enables offline support and caching

const CACHE_NAME = 'nexus-os-v1';

// Files to cache immediately on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
];

// Install event - fires when SW is first installed
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();  // Activate immediately
});

// Activate event - fires when SW takes control
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)  // Find old caches
          .map((name) => caches.delete(name))     // Delete them
      );
    })
  );
  self.clients.claim();  // Take control of open pages
});

// Fetch event - intercept network requests
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip Ollama API requests (they need to go to the server)
  if (event.request.url.includes('localhost:11434')) return;

  event.respondWith(
    // Try cache first, then network
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      // Not in cache - fetch from network
      return fetch(event.request).then((networkResponse) => {
        // Cache successful responses for next time
        if (networkResponse.ok) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      });
    })
  );
});
```

**Service Worker Lifecycle:**
1. **Install** - Download and cache assets
2. **Activate** - Clean up old caches
3. **Fetch** - Intercept requests, serve from cache or network

---

# 10. HOW EVERYTHING CONNECTS

## The Data Flow

```
                    ┌─────────────────────────────────────────┐
                    │              index.html                  │
                    │         <div id="root"></div>           │
                    └─────────────────┬───────────────────────┘
                                      │
                                      ▼
                    ┌─────────────────────────────────────────┐
                    │               main.tsx                   │
                    │   createRoot(root).render(<App />)      │
                    └─────────────────┬───────────────────────┘
                                      │
                                      ▼
                    ┌─────────────────────────────────────────┐
                    │                App.tsx                   │
                    │     QueryClient, Router, Providers      │
                    └─────────────────┬───────────────────────┘
                                      │
                                      ▼
                    ┌─────────────────────────────────────────┐
                    │              Index.tsx                   │
                    │           (Home page)                    │
                    └─────────────────┬───────────────────────┘
                                      │
                                      ▼
                    ┌─────────────────────────────────────────┐
                    │            NexusLayout                   │
                    │   Taskbar + Drawers + Gestures          │
                    └─────────────────┬───────────────────────┘
                                      │
          ┌───────────────┬───────────┴───────────┬───────────────┐
          │               │                       │               │
          ▼               ▼                       ▼               ▼
    ┌──────────┐   ┌──────────┐            ┌──────────┐    ┌──────────┐
    │LeftDrawer│   │RightDrawer│           │TopDrawer │    │ Taskbar  │
    │ (AI Hub) │   │ (Social)  │           │  (Apps)  │    │          │
    └────┬─────┘   └──────────┘            └──────────┘    └──────────┘
         │
    ┌────┴────┬──────────┬──────────┐
    │         │          │          │
    ▼         ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐
│ AIChat │ │ Image  │ │ Music  │
│        │ │  Gen   │ │  Gen   │
└────┬───┘ └───┬────┘ └───┬────┘
     │         │          │
     └─────────┴──────────┘
               │
               ▼
    ┌─────────────────────┐
    │     useOllama       │
    │   (API calls to     │
    │   local Ollama)     │
    └─────────────────────┘
```

## The State Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        useAppStore                               │
│                    (Zustand Global State)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STATE                              │  ACTIONS                   │
│  ─────                              │  ───────                   │
│  • leftDrawerOpen: boolean          │  • toggleLeftDrawer()     │
│  • rightDrawerOpen: boolean         │  • toggleRightDrawer()    │
│  • topDrawerOpen: boolean           │  • toggleTopDrawer()      │
│  • aiMessages: Message[]            │  • addAIMessage()         │
│  • isAILoading: boolean             │  • setAILoading()         │
│  • activeAITab: 'chat'|'image'|..   │  • setActiveAITab()       │
│  • pinnedApps: PinnedApp[]          │  • pinApp() / unpinApp()  │
│                                     │                            │
└─────────────────────────────────────────────────────────────────┘
                              │
        Components call useAppStore() to read/update state
                              │
    ┌─────────────────────────┼─────────────────────────┐
    │                         │                         │
    ▼                         ▼                         ▼
┌─────────┐            ┌─────────────┐           ┌──────────┐
│NexusLayout           │  LeftDrawer │           │  AIChat  │
│                      │             │           │          │
│ Reads:               │ Reads:      │           │ Reads:   │
│ • all drawer states  │ • open state│           │• messages│
│                      │ • activeTab │           │• loading │
│ Calls:               │             │           │          │
│ • toggleDrawers      │ Calls:      │           │ Calls:   │
│ • closeAll           │ • setTab    │           │• addMsg  │
│                      │ • toggle    │           │• setLoad │
└─────────┘            └─────────────┘           └──────────┘
```

## The Style Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      tailwind.config.ts                          │
│                                                                  │
│  Defines:                                                        │
│  • Colors that reference CSS variables                           │
│  • Custom animations                                             │
│  • Font families                                                 │
│  • Border radius values                                          │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                        src/index.css                             │
│                                                                  │
│  @layer base:                                                    │
│  • :root CSS variables (colors, shadows, etc.)                   │
│  • Global element styles                                         │
│                                                                  │
│  @layer components:                                              │
│  • .glass, .glass-hover                                          │
│  • .neon-glow, .neon-glow-purple                                 │
│  • .drawer, .drawer-left, .drawer-right                          │
│  • .taskbar                                                      │
│  • .btn-neon, .btn-glass                                         │
│  • Animations (@keyframes)                                       │
└─────────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Components                                  │
│                                                                  │
│  Use Tailwind classes + custom classes:                          │
│                                                                  │
│  <div className="glass rounded-xl p-4 neon-glow">               │
│       ▲           ▲        ▲       ▲                            │
│       │           │        │       │                            │
│    Custom      Tailwind  Tailwind  Custom                       │
│    (index.css)                     (index.css)                   │
│                                                                  │
│  cn() function merges and dedupes classes                        │
└─────────────────────────────────────────────────────────────────┘
```

---

# 🎉 CONGRATULATIONS, DEVON!

You now have a complete understanding of:

1. **React Fundamentals**
   - Components, Props, State
   - Hooks (useState, useEffect, useCallback, useRef)
   - Conditional rendering
   - Event handling

2. **TypeScript**
   - Interfaces for type safety
   - Generic types
   - Type annotations

3. **State Management**
   - Zustand for global state
   - Local state with useState
   - Persistent storage

4. **Custom Hooks**
   - Encapsulating logic
   - API integration
   - Touch gesture handling

5. **Styling**
   - Tailwind CSS utilities
   - CSS custom properties
   - CSS layers (@layer)
   - Animations and transitions
   - Glassmorphism effects

6. **Modern Web Features**
   - PWA (Progressive Web App)
   - Service Workers
   - Touch gestures
   - Haptic feedback

7. **Project Architecture**
   - File organization
   - Component composition
   - Separation of concerns

---

## Next Steps to Learn More

1. **Add a new feature** - Try adding a Notes app
2. **Modify the theme** - Change the neon colors
3. **Add authentication** - Connect a login system
4. **Add data persistence** - Save to a database
5. **Deploy it** - Make it live on the internet

Happy coding! 🚀
