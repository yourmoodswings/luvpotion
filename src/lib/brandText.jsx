import IkaWordmark from '../components/IkaWordmark';

/** Format display copy only; catalogue values, searches and accessible labels stay text. */
export function brandText(value) {
  if (typeof value !== 'string' || !/\bIKA\b/.test(value)) return value;
  return value.split(/(\bIKA\b)/).map((part, index) =>
    part === 'IKA' ? <IkaWordmark key={`ika-${index}`} /> : part
  );
}
