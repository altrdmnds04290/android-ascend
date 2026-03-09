import { useEffect, useRef, useCallback } from 'react';

interface SwipeConfig {
  threshold?: number;
  edgeWidth?: number;
  topEdgeHeight?: number;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeDown?: () => void;
  onSwipeUp?: () => void;
}

interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
  isEdgeSwipe: 'left' | 'right' | 'top' | null;
}

export const useSwipeGestures = (config: SwipeConfig) => {
  const {
    threshold = 50,
    edgeWidth = 25,
    topEdgeHeight = 50,
    onSwipeLeft,
    onSwipeRight,
    onSwipeDown,
    onSwipeUp,
  } = config;

  const touchRef = useRef<TouchState | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  const triggerHaptic = useCallback(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }, []);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    const { clientX, clientY } = touch;
    const screenWidth = window.innerWidth;

    let isEdgeSwipe: 'left' | 'right' | 'top' | null = null;

    // Detect edge zones
    if (clientX <= edgeWidth) {
      isEdgeSwipe = 'left';
    } else if (clientX >= screenWidth - edgeWidth) {
      isEdgeSwipe = 'right';
    } else if (clientY <= topEdgeHeight) {
      isEdgeSwipe = 'top';
    }

    touchRef.current = {
      startX: clientX,
      startY: clientY,
      startTime: Date.now(),
      isEdgeSwipe,
    };
  }, [edgeWidth, topEdgeHeight]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!touchRef.current?.isEdgeSwipe) return;
    
    // Prevent scrolling during edge swipes
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchRef.current.startX;
    const deltaY = touch.clientY - touchRef.current.startY;

    if (touchRef.current.isEdgeSwipe === 'left' && deltaX > 20) {
      e.preventDefault();
    } else if (touchRef.current.isEdgeSwipe === 'right' && deltaX < -20) {
      e.preventDefault();
    } else if (touchRef.current.isEdgeSwipe === 'top' && deltaY > 20) {
      e.preventDefault();
    }
  }, []);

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

    // Determine swipe direction based on edge start
    if (touchRef.current.isEdgeSwipe === 'left' && deltaX > threshold && absX > absY) {
      triggerHaptic();
      onSwipeRight?.();
    } else if (touchRef.current.isEdgeSwipe === 'right' && deltaX < -threshold && absX > absY) {
      triggerHaptic();
      onSwipeLeft?.();
    } else if (touchRef.current.isEdgeSwipe === 'top' && deltaY > threshold && absY > absX) {
      triggerHaptic();
      onSwipeDown?.();
    } else if (absY > threshold && deltaY < 0 && absY > absX) {
      // Swipe up from anywhere (for closing top drawer)
      triggerHaptic();
      onSwipeUp?.();
    }

    touchRef.current = null;
  }, [threshold, onSwipeLeft, onSwipeRight, onSwipeDown, onSwipeUp, triggerHaptic]);

  useEffect(() => {
    const element = elementRef.current || document;

    element.addEventListener('touchstart', handleTouchStart as EventListener, { passive: true });
    element.addEventListener('touchmove', handleTouchMove as EventListener, { passive: false });
    element.addEventListener('touchend', handleTouchEnd as EventListener, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart as EventListener);
      element.removeEventListener('touchmove', handleTouchMove as EventListener);
      element.removeEventListener('touchend', handleTouchEnd as EventListener);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { elementRef };
};
