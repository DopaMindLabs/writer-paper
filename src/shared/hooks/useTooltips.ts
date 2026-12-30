import { useCallback, useId } from 'react';

const controls = 'button[title], label[title], .bar button[aria-label]';
const delay = 2000;

function place(tip: HTMLElement, tool: HTMLElement) {
  const box = tool.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = tip;
  const gap = 6;
  let left = box.left + (box.width - width) / 2;
  let top = box.top >= height + 2 * gap ? box.top - height - gap : box.bottom + gap;
  if (tool.closest('.bar[data-upright]')) {
    left = box.right + width + 2 * gap <= innerWidth ? box.right + gap : box.left - width - gap;
    top = box.top + (box.height - height) / 2;
  }
  tip.style.left = Math.max(gap, Math.min(left, innerWidth - width - gap)) + 'px';
  tip.style.top = Math.max(gap, Math.min(top, innerHeight - height - gap)) + 'px';
}

function watch(tool: HTMLElement, tip: HTMLElement, keyboard: boolean) {
  const title = tool.title;
  const label = title || tool.getAttribute('aria-label');
  // Writer UI supplies a native title. Suppress the browser's earlier tooltip
  // only while this control is active, keeping its accessible name intact.
  if (title) tool.removeAttribute('title');
  const show = () => {
    if (!tool.isConnected || !label) return;
    tip.textContent = label;
    tool.closest('dialog, .paper-ui')?.append(tip);
    tip.showPopover?.();
    place(tip, tool);
    if (label !== tool.getAttribute('aria-label') && !tool.hasAttribute('aria-describedby')) {
      tool.setAttribute('aria-describedby', tip.id);
    }
  };
  const timer = keyboard ? undefined : window.setTimeout(show, delay);
  if (keyboard) show();
  const hide = () => {
    clearTimeout(timer);
    tip.remove();
    if (tool.getAttribute('aria-describedby') === tip.id) tool.removeAttribute('aria-describedby');
  };
  const leave = () => {
    hide();
    if (title && !tool.hasAttribute('title')) tool.title = title;
  };
  return { tool, hide, leave };
}

/** One hover timer per surface, including tools inside native dialogs. */
export function useTooltips() {
  const id = useId();
  return useCallback((surface: HTMLDivElement | null) => {
    if (!surface) return;
    const tip = document.createElement('span');
    tip.id = id;
    tip.className = 'tool-label';
    tip.setAttribute('role', 'tooltip');
    tip.popover = 'manual';
    let active: ReturnType<typeof watch> | undefined;
    const leave = () => {
      active?.leave();
      active = undefined;
    };
    const enter = (event: PointerEvent | FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || target === tip || target.closest('.paper-ui') !== surface) return;
      if ('pointerType' in event) {
        if (event.pointerType === 'touch' || event.buttons || active?.tool.contains(target)) return;
      } else if (!target.matches(':focus-visible')) return;
      leave();
      const tool = target.closest<HTMLElement>(controls);
      if (tool) active = watch(tool, tip, event.type === 'focusin');
    };
    const out = ({ relatedTarget }: PointerEvent | FocusEvent) => {
      if (relatedTarget === tip || (relatedTarget instanceof Node && active?.tool.contains(relatedTarget))) return;
      leave();
    };
    const hide = () => active?.hide();
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    surface.addEventListener('pointerover', enter, options);
    surface.addEventListener('pointerout', out, options);
    surface.addEventListener('focusin', enter, options);
    surface.addEventListener('focusout', out, options);
    surface.addEventListener('pointerdown', hide, options);
    surface.addEventListener('pointercancel', leave, options);
    surface.addEventListener('click', hide, options);
    window.addEventListener('blur', leave, options);
    window.addEventListener('resize', hide, options);
    window.addEventListener('scroll', hide, options);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && tip.isConnected) {
        event.preventDefault();
        event.stopPropagation();
      }
      hide();
    }, options);
    return () => { controller.abort(); leave(); };
  }, [id]);
}
