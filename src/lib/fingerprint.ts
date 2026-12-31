/** Short fingerprint of a message, used to notice when it was edited after its translation was written. */
export const fingerprint = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.codePointAt(0)!) | 0;
  return (h >>> 0).toString(36);
};
