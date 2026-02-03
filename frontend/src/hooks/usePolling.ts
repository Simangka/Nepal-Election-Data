import { useEffect, useRef, useCallback } from 'react';

interface UsePollingOptions {
  interval?: number; // milliseconds
  enabled?: boolean;
  onError?: (error: Error) => void;
}

export function usePolling(
  callback: () => Promise<void> | void,
  options: UsePollingOptions = {}
) {
  const { interval = 30000, enabled = true, onError } = options;
  const savedCallback = useRef(callback);
  const intervalId = useRef<ReturnType<typeof setInterval> | null>(null);

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the polling interval
  useEffect(() => {
    if (!enabled) {
      if (intervalId.current) {
        clearInterval(intervalId.current);
        intervalId.current = null;
      }
      return;
    }

    const tick = async () => {
      try {
        await savedCallback.current();
      } catch (error) {
        if (onError && error instanceof Error) {
          onError(error);
        } else {
          console.error('Polling error:', error);
        }
      }
    };

    // Execute immediately on mount
    tick();

    // Set up interval
    intervalId.current = setInterval(tick, interval);

    // Cleanup on unmount or when dependencies change
    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
        intervalId.current = null;
      }
    };
  }, [interval, enabled, onError]);

  // Manual refresh function
  const refresh = useCallback(async () => {
    try {
      await savedCallback.current();
    } catch (error) {
      if (onError && error instanceof Error) {
        onError(error);
      }
      throw error;
    }
  }, [onError]);

  return { refresh };
}

// Hook for visibility-based polling (pauses when tab is hidden)
export function useVisibilityPolling(
  callback: () => Promise<void> | void,
  options: UsePollingOptions = {}
) {
  const { interval = 30000, enabled = true, onError } = options;
  const [isVisible, setIsVisible] = useState(true);
  const { refresh } = usePolling(callback, {
    interval,
    enabled: enabled && isVisible,
    onError,
  });

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return { refresh, isVisible };
}

// Hook to track online/offline status
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

import { useState } from 'react';
