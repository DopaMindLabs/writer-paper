import { useEffect, useState } from 'react';
import { Install } from './Install';
import { watchOffline, type OfflineState } from '@/core/pwa/watchOffline';

interface InstallRequest extends Event {
  prompt(): Promise<unknown>;
}

function canPrompt(event: Event): event is InstallRequest {
  return 'prompt' in event && typeof event.prompt === 'function';
}

export function WebInstall() {
  const [status, report] = useState<OfflineState>('preparing');
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches
    || ('standalone' in navigator && navigator.standalone === true));
  const [request, setRequest] = useState<InstallRequest>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener('beforeinstallprompt', event => {
      if (!canPrompt(event)) return;
      event.preventDefault();
      setRequest(event);
    }, { signal });
    window.addEventListener('appinstalled', () => {
      setInstalled(true);
      setRequest(undefined);
    }, { signal });
    void watchOffline(signal, report);
    return () => controller.abort();
  }, []);

  const install = request && (async () => {
    setRequest(undefined);
    await request.prompt();
  });
  return <Install status={status} installed={installed} prompt={install}/>;
}
