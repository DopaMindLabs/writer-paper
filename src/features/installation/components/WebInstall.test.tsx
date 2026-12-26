import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { WebInstall } from './WebInstall';
import { watchOffline } from '@/core/pwa/watchOffline';

afterEach(() => vi.unstubAllGlobals());

function browser() {
  const worker = Object.assign(new EventTarget(), {state: 'installing'});
  const registration = Object.assign(new EventTarget(), {
    installing: worker as EventTarget | null,
    waiting: null as EventTarget | null,
    active: null as typeof worker | null,
  });
  const register = vi.fn(async () => registration);
  const serviceWorker = Object.assign(new EventTarget(), {register});
  vi.stubGlobal('navigator', {serviceWorker});
  vi.stubGlobal('matchMedia', () => ({matches: false}));
  return {serviceWorker, register, registration, worker};
}

it('follows worker activation and waiting updates and stops listening on abort', async () => {
  const {serviceWorker, register, registration, worker} = browser();
  const controller = new AbortController();
  const report = vi.fn();
  await watchOffline(controller.signal, report);
  expect(register).toHaveBeenCalledWith('/sw.js', {updateViaCache:'none'});
  expect(report).toHaveBeenLastCalledWith('preparing');
  registration.installing = null;
  registration.waiting = worker;
  registration.dispatchEvent(new Event('updatefound'));
  expect(report).toHaveBeenLastCalledWith('preparing');
  registration.waiting = null;
  registration.active = worker;
  worker.state = 'activated';
  worker.dispatchEvent(new Event('statechange'));
  expect(report).toHaveBeenLastCalledWith('ready');
  registration.waiting = new EventTarget();
  serviceWorker.dispatchEvent(new Event('controllerchange'));
  expect(report).toHaveBeenLastCalledWith('update');
  controller.abort();
  report.mockClear();
  registration.dispatchEvent(new Event('updatefound'));
  worker.dispatchEvent(new Event('statechange'));
  serviceWorker.dispatchEvent(new Event('controllerchange'));
  expect(report).not.toHaveBeenCalled();
});

it('ignores a registration that settles after the view unmounts', async () => {
  const {register} = browser();
  const report = vi.fn();
  for (const fail of [false, true]) {
    if (fail) register.mockRejectedValueOnce(new Error('blocked'));
    const controller = new AbortController();
    const pending = watchOffline(controller.signal, report);
    controller.abort();
    await pending;
  }
  expect(report).not.toHaveBeenCalled();
});

it('reports missing workers and denied offline storage', async () => {
  const {registration, register} = browser();
  registration.installing = null;
  const report = vi.fn();
  await watchOffline(new AbortController().signal, report);
  expect(report).toHaveBeenCalledWith('unavailable');
  register.mockRejectedValueOnce(new Error('denied'));
  render(<WebInstall/>);
  expect(await screen.findByText('Offline access unavailable')).toBeVisible();
  expect(screen.getByText(/allow site storage/)).toBeVisible();
});

it('consumes an install prompt once and removes the fallback after installation', async () => {
  browser();
  const prompt = vi.fn().mockResolvedValue(undefined);
  const view = render(<WebInstall/>);
  const button = () => screen.queryByRole('button', {name:'Install Writer Paper'});
  fireEvent(window, new Event('beforeinstallprompt'));
  expect(button()).toBeNull();
  const offer = () => Object.assign(new Event('beforeinstallprompt', {cancelable:true}), {prompt});
  const event = offer();
  fireEvent(window, event);
  expect(event.defaultPrevented).toBe(true);
  await act(async () => { fireEvent.click(screen.getByRole('button', {name:'Install Writer Paper'})); });
  expect(prompt).toHaveBeenCalledOnce();
  expect(button()).toBeNull();
  fireEvent(window, new Event('appinstalled'));
  expect(screen.queryByText('How to install')).toBeNull();
  view.unmount();
  const late = offer();
  fireEvent(window, late);
  expect(late.defaultPrevented).toBe(false);
});

it.each(['iOS', 'desktop'])('detects an existing %s installation', async platform => {
  browser();
  if (platform === 'iOS') Object.assign(navigator, {standalone:true});
  else vi.stubGlobal('matchMedia', () => ({matches:true}));
  await act(async () => { render(<WebInstall/>); });
  expect(screen.queryByText('How to install')).toBeNull();
});
