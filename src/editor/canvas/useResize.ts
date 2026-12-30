import { useEffectEvent, useLayoutEffect, type RefObject } from 'react';

/** Runs when the desk around the canvas or the visible part of the browser window changes. */
export function useResize(surface:RefObject<HTMLElement | null>, onResize:() => void) {
  const resize = useEffectEvent(onResize);
  useLayoutEffect(() => {
    const desk = surface.current?.closest('.artboard');
    if (!desk) return;
    const listen = () => resize();
    const observer = new ResizeObserver(listen);
    observer.observe(desk);
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize',listen);
    viewport?.addEventListener('scroll',listen);
    window.addEventListener('resize',listen);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener('resize',listen);
      viewport?.removeEventListener('scroll',listen);
      window.removeEventListener('resize',listen);
    };
  },[surface]);
}
