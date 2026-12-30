import { act, fireEvent, render, screen } from '@testing-library/react';
import { IconButton } from '@dopamindlabs/writer-ui/IconButton';
import { Brush, Undo2 } from '@dopamindlabs/writer-ui/icons';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Surface } from './Surface';

function tools() {
  const { unmount } = render(<Surface>
    <IconButton variant="tool" icon={Brush} label="Brush" />
    <IconButton variant="tool" icon={Undo2} label="Undo" disabled />
    <button aria-label="Colour" title="Colour, #112233" />
    <button>Apply</button>
  </Surface>);
  return {
    brush: screen.getByRole('button', { name: 'Brush' }),
    undo: screen.getByRole('button', { name: 'Undo' }),
    colour: screen.getByRole('button', { name: 'Colour' }),
    unmount,
  };
}

const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const tip = () => screen.queryByRole('tooltip');

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it('waits two seconds on the same tool, including moves across the icon', () => {
  const { brush, undo } = tools();
  fireEvent.pointerOver(brush, { pointerType: 'mouse' });
  expect(brush).not.toHaveAttribute('title', 'Brush');
  tick(1200);
  const icon = brush.querySelector('svg');
  if (!icon) throw new Error('Missing brush icon');
  fireEvent.pointerOut(brush, { relatedTarget: icon });
  fireEvent.pointerOver(icon, { relatedTarget: brush });
  tick(799);
  expect(tip()).toBeNull();
  tick(1);
  expect(tip()).toHaveTextContent('Brush');
  expect(brush).toHaveAccessibleName('Brush');
  fireEvent.pointerOut(icon, { relatedTarget: undo });
  fireEvent.pointerOver(undo, { pointerType: 'mouse' });
  tick(1999);
  expect(tip()).toBeNull();
  tick(1);
  expect(tip()).toHaveTextContent('Undo');
  expect(undo).toBeDisabled();
  fireEvent.pointerOut(undo);
  expect(tip()).toBeNull();
});

it('cancels brief hovers, ignores touch and dragging, and clears pending work on unmount', () => {
  const { brush, unmount } = tools();
  fireEvent.pointerOver(brush);
  tick(1500);
  fireEvent.pointerOut(brush);
  fireEvent.pointerOver(brush, { pointerType: 'touch' });
  tick(2200);
  expect(tip()).toBeNull();
  fireEvent.pointerOver(brush, { pointerType: 'pen', buttons: 1 });
  tick(2100);
  expect(tip()).toBeNull();
  fireEvent.pointerOver(brush, { pointerType: 'pen' });
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('shows keyboard labels on focus and dismisses them with Escape or blur', () => {
  const { brush, colour } = tools();
  fireEvent.pointerOver(brush);
  tick(300);
  fireEvent.keyDown(document.body, { key: 'Tab' });
  act(() => brush.focus());
  expect(tip()).toHaveTextContent('Brush');
  fireEvent.keyDown(brush, { key: 'Escape' });
  expect(tip()).toBeNull();
  expect(brush).toHaveFocus();
  act(() => colour.focus());
  expect(tip()).toHaveTextContent('Colour, #112233');
  expect(colour).toHaveAccessibleDescription('Colour, #112233');
  act(() => colour.blur());
  expect(tip()).toBeNull();
});

it('uses the accessible name when the zoom control has no title', () => {
  render(<Surface><div className="bar">
    <button aria-label="80%, back to 100%">80%</button>
  </div></Surface>);
  const zoom = screen.getByText('80%');
  fireEvent.pointerOver(zoom);
  tick(2000);
  expect(tip()).toHaveTextContent('80%, back to 100%');
  fireEvent.scroll(window);
  expect(tip()).toBeNull();
  fireEvent.pointerOut(zoom);
  expect(zoom).not.toHaveAttribute('title');
});

it('hides the label on press and leaves text buttons alone', () => {
  const { colour } = tools();
  fireEvent.pointerOver(colour);
  tick(2000);
  expect(tip()).toHaveTextContent('Colour, #112233');
  fireEvent.pointerDown(colour);
  expect(tip()).toBeNull();
  fireEvent.pointerOut(colour);
  expect(colour).toHaveAttribute('title', 'Colour, #112233');
  fireEvent.pointerOver(screen.getByText('Apply'));
  tick(2500);
  expect(tip()).toBeNull();
});
