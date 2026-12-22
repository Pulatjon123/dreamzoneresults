/**
 * Formal silhouettes shown when a person has no photo. Drawn on a 100×100 grid as plain path data,
 * so the page (SVG) and the share image (canvas) use the same drawing.
 */
export type AvatarKind = 'male' | 'female' | 'neutral';

const FEMALE_FIRST = new Set(['shoxista', 'hulkar', 'moxinur', 'jasmina', 'maftuna', 'feride', 'fazilat', 'ozoda']);
const MALE_FIRST = new Set(['samandar']);

/**
 * Uzbek surnames and patronymics carry the gender (-ov / -ova, o‘g‘li / qizi). When only a first name is
 * published, use typical name endings, then a short list. Anything unclear gets the neutral silhouette.
 */
export function avatarKind(fullName: string): AvatarKind {
  const words = fullName.toLowerCase().replace(/[^\p{L}\s]/gu, '').split(/\s+/).filter(Boolean);
  if (words.some((w) => /(ova|eva|ovna|evna)$|^(qizi|kizi)$/.test(w))) return 'female';
  if (words.some((w) => /(ov|ev|ovich|evich)$|^(ogli|ugli)$/.test(w))) return 'male';
  if (words.some((w) => /(bek|iddin)$/.test(w) || MALE_FIRST.has(w))) return 'male';
  if (words.some((w) => /(bonu|gul)$/.test(w) || FEMALE_FIRST.has(w))) return 'female';
  return 'neutral';
}

export const AVATAR_BG = ['#b9d8f6', '#86b9ea'] as const;

const SUIT = '#0b3f78';
const FACE = '#f3f8fd';
const SHOULDERS = 'M10 100 C10 80 22 73 40 68 L60 68 C78 73 90 80 90 100 Z';

export const AVATAR_SHAPES: Record<AvatarKind, ReadonlyArray<{ d: string; fill: string }>> = {
  male: [
    { d: SHOULDERS, fill: SUIT },
    { d: 'M38 69 L42 65 H58 L62 69 L53 100 H47 Z', fill: '#ffffff' },
    { d: 'M47 76 H53 L55 95 L50 100 L45 95 Z', fill: '#0a74d1' },
    { d: 'M42 52 H58 V67 L50 76 L42 67 Z', fill: '#d5e4f3' },
    { d: 'M34 36 C34 24 41 18 50 18 C59 18 66 24 66 36 C66 50 59 60 50 60 C41 60 34 50 34 36 Z', fill: FACE },
    { d: 'M33 39 C29 20 38 10 51 10 C65 10 71 21 67 39 C65 36 65 32 63 28 C55 30 46 28 41 24 C37 28 36 33 33 39 Z', fill: '#12294a' },
  ],
  female: [
    { d: SHOULDERS, fill: SUIT },
    { d: 'M50 9 C33 9 26 22 27 38 C28 50 28 60 23 71 C31 83 42 88 50 88 C58 88 69 83 77 71 C72 60 72 50 73 38 C74 22 67 9 50 9 Z', fill: '#0a74d1' },
    { d: 'M32 55 C40 67 57 69 71 58 C73 63 74 67 77 71 C62 80 42 74 32 55 Z', fill: '#085ba6' },
    { d: 'M36 37 C36 25 42 20 50 20 C58 20 64 25 64 37 C64 49 58 58 50 58 C42 58 36 49 36 37 Z', fill: FACE },
  ],
  neutral: [
    { d: SHOULDERS, fill: SUIT },
    { d: 'M32 37 C32 23 40 15 50 15 C60 15 68 23 68 37 C68 52 60 62 50 62 C40 62 32 52 32 37 Z', fill: SUIT },
  ],
};
