/**
 * Dream Zone mark — a "D" split by a diagonal slit, with a bird flying out of it.
 * Vector redraw of the centre's logo on a 100×100 grid, shared by the header, footer,
 * favicon and the canvas story card so the mark is identical everywhere.
 */
export const LOGO = {
  /** Upper part of the D (above the slit). */
  upper: 'M21 28H48C58.5 28 66.4 34.4 67.7 41.6L21 55Z',
  /** Lower wedge of the D (below the slit). */
  lower: 'M21 72L68 43.8C68.2 45.8 68.2 48 68 50C68 62 60 72 48 72Z',
  /** Bird leaving the D. */
  bird: 'M68.5 42.5C71.5 40.2 74.2 38.6 76.4 36.4L74.6 31.6C75.2 28.8 77.2 26.2 79.8 24.6C80.2 27.6 81.2 30 83 31.6C84.2 29.6 86.4 28.6 88.6 29.2L91 30.4L88.6 31.6C87.9 35.6 84.6 38.6 79.6 39.4C76 40.8 72.4 42 68.5 42.5Z',
  /** Brand blues taken from the logo. */
  colors: { from: '#38b6ff', to: '#0a74d1' },
} as const;
