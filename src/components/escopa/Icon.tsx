const paths = {
  deck: 'M8 4h12v17H8z M5 18l-3-14 10-2 M14 9l3 3.5-3 3.5-3-3.5z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  reset: 'M3 4v6h6 M3.5 10a9 9 0 1 1 .7 6',
  close: 'M6 6l12 12M6 18 18 6',
  undo: 'M9 4 3 10l6 6M3 10h11q7 0 7 7v2',
  history: 'M3 4v6h6 M3.5 10a9 9 0 1 1 .7 6 M12 7v6l4 2',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  check: 'M4 13l5 5L20 6',
  Scopas: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z',
}
export function Icon({ name, size = 19 }: { name: keyof typeof paths, size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" strokeWidth={name === 'check' ? 2.5 : 1.8} aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}
