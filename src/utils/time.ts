export function formatDuration(milliseconds: number): string {
  const centiseconds = Math.floor(Math.max(0, Number.isFinite(milliseconds) ? milliseconds : 0) / 10);
  const minutes = Math.floor(centiseconds / 6000);
  const seconds = Math.floor(centiseconds / 100) % 60;
  const fraction = centiseconds % 100;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(fraction).padStart(2, '0')}`;
}
