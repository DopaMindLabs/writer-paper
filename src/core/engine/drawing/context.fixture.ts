export function context(canvas: HTMLCanvasElement) {
  const result = canvas.getContext('2d');
  if (!result) throw new Error('Missing 2D context');
  return result;
}
