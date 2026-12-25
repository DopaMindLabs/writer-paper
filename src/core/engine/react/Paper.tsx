import { useRef, useState, useLayoutEffect } from 'react';
import { createPaper, type PaperController } from '../index.js';
import { Context } from './usePaper.js';
import type { PaperProps } from './types.js';
const useController = (props: PaperProps) => {
  const node = useRef<HTMLDivElement>(null);
  const [controller, setController] = useState<PaperController | null>(null);
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });
  useLayoutEffect(() => {
    if (!node.current) return;
    const p = latest.current;
    const api = createPaper({
      container: node.current,
      label: p.label,
      initialDocument: p.initialDocument,
      initialViewport: p.initialViewport,
      readOnly: p.readOnly,
      fingerDrawing: p.fingerDrawing,
      theme: p.theme,
    });
    api.on('change', (e) => latest.current.onChange?.(e));
    api.on('viewport', (e) => latest.current.onViewport?.(e));
    api.on('state', (e) => latest.current.onState?.(e));
    api.on('error', (e) => latest.current.onError?.(e));
    setController(api);
    return () => {
      api.destroy();
      setController(null);
    };
  }, []);
  return { controller, node };
};
export const Paper = (props: PaperProps) => {
  const { controller, node } = useController(props);
  const { ref, label, readOnly, fingerDrawing, theme } = props;
  useLayoutEffect(() => {
    if (!controller) return;
    if (typeof ref === 'function') {
      const cleanup = ref(controller);
      return () => {
        if (typeof cleanup === 'function') cleanup();
        else ref(null);
      };
    }
    if (ref) {
      ref.current = controller;
      return () => {
        ref.current = null;
      };
    }
  }, [ref, controller]);
  useLayoutEffect(() => {
    if (!controller) return;
    node.current?.firstElementChild?.setAttribute('aria-label', label);
    controller.setReadOnly(readOnly ?? false);
    controller.setFingerDrawing(fingerDrawing ?? false);
    controller.setTheme(theme ?? 'light');
  }, [node, label, controller, readOnly, fingerDrawing, theme]);
  return (
    <Context.Provider value={controller}>
      <div
        data-paper-root=""
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          minHeight: 0,
        }}
      >
        {props.children}
        <div ref={node} style={{ flex: '1 1 auto', minHeight: 0, minWidth: 0 }} />
      </div>
    </Context.Provider>
  );
};
