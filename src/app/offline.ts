export type OfflineState = 'preparing' | 'ready' | 'update' | 'unavailable';

// The browser owns activation. Never skip waiting or reload an open drawing.
export async function watchOffline(signal: AbortSignal, report: (state: OfflineState) => void) {
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    if (signal.aborted) return;

    const refresh = () => {
      if (registration.waiting && registration.active) report('update');
      else if (registration.active?.state === 'activated') report('ready');
      else if (registration.installing || registration.active || registration.waiting) report('preparing');
      else report('unavailable');
    };
    const observe = () => {
      const worker = registration.installing ?? registration.waiting ?? registration.active;
      worker?.addEventListener('statechange', refresh, {signal});
      refresh();
    };
    registration.addEventListener('updatefound', observe, {signal});
    navigator.serviceWorker.addEventListener('controllerchange', refresh, {signal});
    observe();
  } catch {
    if (!signal.aborted) report('unavailable');
  }
}
