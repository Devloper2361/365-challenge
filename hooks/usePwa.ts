'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

export type OfflineStatus = 'dev' | 'caching' | 'ready';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const isProductionBuild = process.env.NODE_ENV === 'production';

function subscribeOnline(onStoreChange: () => void) {
  window.addEventListener('online', onStoreChange);
  window.addEventListener('offline', onStoreChange);
  return () => {
    window.removeEventListener('online', onStoreChange);
    window.removeEventListener('offline', onStoreChange);
  };
}

function getOnlineSnapshot() {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

function getServerOnlineSnapshot() {
  return true;
}

function collectSameOriginAssets(): string[] {
  const urls = new Set<string>(['/', '/manifest.json']);
  try {
    const entries = performance.getEntriesByType('resource');
    for (const entry of entries) {
      const name = entry.name;
      if (!name) continue;
      const parsed = new URL(name, window.location.origin);
      if (parsed.origin !== window.location.origin) continue;
      if (
        parsed.pathname.startsWith('/_next/static/') ||
        parsed.pathname.startsWith('/icons/') ||
        parsed.pathname === '/manifest.json'
      ) {
        urls.add(parsed.href);
      }
    }
  } catch {
    // Ignore performance API restrictions
  }
  return Array.from(urls);
}

export function usePwa() {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getServerOnlineSnapshot
  );

  const [offlineStatus, setOfflineStatus] = useState<OfflineStatus>(() =>
    isProductionBuild ? 'caching' : 'dev'
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone ===
          true
      );
    } catch {
      return false;
    }
  });

  // Request durable storage once on client mount (fails silently if unsupported)
  useEffect(() => {
    try {
      const storage = navigator.storage;
      if (storage && typeof storage.persist === 'function') {
        storage.persist().catch(() => {});
      }
    } catch {
      // Ignore storage persistence errors in restricted/iframe contexts
    }
  }, []);

  // Track native install prompt lifecycle
  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  // Register production-only service worker and warm active static chunks
  useEffect(() => {
    if (!isProductionBuild) return;
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let active = true;

    const sendWarmAssets = (worker: ServiceWorker | null | undefined) => {
      if (!worker) return;
      try {
        worker.postMessage({
          type: 'CACHE_ASSETS',
          urls: collectSameOriginAssets(),
        });
      } catch {
        // Ignore postMessage failures
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (!active) return;
      if (event.data && event.data.type === 'CACHE_COMPLETE') {
        setOfflineStatus('ready');
      }
    };

    const handleControllerChange = () => {
      if (!active) return;
      const controller = navigator.serviceWorker.controller;
      if (controller) {
        sendWarmAssets(controller);
        setOfflineStatus('ready');
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      handleControllerChange
    );

    const registerWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        });
        if (!active) return;

        registration.update().catch(() => {});

        if (registration.active) {
          sendWarmAssets(registration.active);
          setOfflineStatus('ready');
        }

        const readyReg = await navigator.serviceWorker.ready;
        if (!active) return;
        sendWarmAssets(readyReg.active);
        setOfflineStatus('ready');
      } catch {
        // Swallow registration errors silently in preview/iframe sandboxes
      }
    };

    registerWorker();

    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener('message', handleMessage);
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        handleControllerChange
      );
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
    } catch {
      // Ignore dismissed or blocked prompt errors
    }
    return false;
  }, [deferredPrompt]);

  return {
    isOnline,
    offlineStatus,
    canInstall: !isInstalled && deferredPrompt !== null,
    promptInstall,
  };
}
