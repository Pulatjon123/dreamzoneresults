import { useSyncExternalStore } from 'react';

/** Phones and tablets: a narrow screen, or no mouse at all. Same rule as the `phone:` variant in tailwind.config.js. */
const query = window.matchMedia('(max-width: 639px), (any-hover: none)');
const subscribe = (onChange: () => void) => {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export const usePhone = () => useSyncExternalStore(subscribe, () => query.matches);
