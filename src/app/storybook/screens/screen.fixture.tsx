import { useEffect, useRef, useState, type SyntheticEvent } from 'react';

export interface ScreenProps {
  /** A file name in src/app/storybook/screens/html, without its ending. */
  screen: string;
  /** Picks one part of the screen, as a CSS selector. Leave out to show all of it. */
  part?: string;
}

/** Takes chosen parts out of a screen and lays them side by side. Touch parts keep their 44 px targets. */
export const showPart = (page: Document, part: string) => {
  const board = page.querySelector<HTMLElement>('.tk');
  const found = [...page.querySelectorAll<HTMLElement>(part)];
  if (!board || !found.length) return;
  const sizes = found.map((node) => node.getBoundingClientRect());
  board.classList.toggle('lg', found.some((node) => node.closest('.lg')));
  found.forEach((node, index) => {
    Object.assign(node.style, {
      position: 'relative', inset: 'auto', transform: 'none', margin: '0', flex: 'none', boxSizing: 'border-box',
      width: `${sizes[index].width}px`, height: `${sizes[index].height}px`,
    });
    node.style.background ||= 'var(--paper)';
  });
  board.replaceChildren(...found);
  Object.assign(board.style, {
    display: 'flex', gap: '24px', padding: '24px', width: 'max-content', height: 'max-content', background: 'var(--desk)',
  });
  page.addEventListener('click', (event) => { event.preventDefault(); });
};

/**
 * One approved screen, shown exactly as drawn. Links between screens work.
 * Wide screens shrink to fit, and never grow past their real size.
 */
export const Screen = ({ screen, part }: ScreenProps) => {
  const space = useRef<HTMLDivElement>(null);
  const [size, measure] = useState({ width: 1440, height: 880 });
  const [room, fit] = useState(0);
  useEffect(() => {
    if (!space.current) return;
    const watch = new ResizeObserver(([entry]) => { fit(entry.contentRect.width); });
    watch.observe(space.current);
    return () => { watch.disconnect(); };
  }, []);
  const ready = ({ currentTarget }: SyntheticEvent<HTMLIFrameElement>) => {
    const page = currentTarget.contentDocument;
    if (!page) return;
    if (part) showPart(page, part);
    const board = page.querySelector<HTMLElement>('.tk');
    if (board) measure({ width: board.offsetWidth, height: board.offsetHeight });
  };
  const scale = Math.min(1, room / size.width);
  return (
    <div ref={space} style={{ height: size.height * scale }}>
      <iframe
        key={`${screen} ${part}`}
        title={part ? `Part of ${screen}` : screen}
        src={`screens/html/${screen}.html`}
        loading="lazy"
        onLoad={ready}
        style={{
          ...size, border: 0, display: 'block', outline: '1px solid #e5e5e5', transform: `scale(${scale})`, transformOrigin: '0 0',
        }}
      />
    </div>
  );
};

/** Shared by every screen story. The code panel names the file to copy from. */
export const asDrawn = (component: string) => ({
  layout: 'fullscreen',
  docs: {
    description: { component },
    source: {
      transform: (_: string, { args }: { args: Partial<ScreenProps> }) => (
        `src/app/storybook/screens/html/${args.screen}.html${args.part ? `\n${args.part}` : ''}`
      ),
    },
  },
});
