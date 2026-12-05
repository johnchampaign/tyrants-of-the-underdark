// A card never shows another card's picture (#116).
//
// Card lists are keyed by position, so one mounted Card is handed a different
// card whenever its slot changes hands (next hand, a refilled market slot, a
// pile view re-sorted). The image hook used to keep the previous card's art in
// state until the new art arrived — and kept it for good if the new art failed
// to load, leaving one card's picture under another card's name and effects.
//
// What this pins: a resolved picture is only ever used for the card it was
// resolved for; anything else falls back (to the named placeholder).
//
//   npx vite-node scripts/test-card-art-matches-card.ts
import { urlForPath } from '../src/image-cache';

let ok = true;
const check = (m: string, cond: boolean) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${m}`); if (!cond) ok = false; };

const A = 'assets/cards/drow/00-unnamed.jpg';
const B = 'assets/cards/dragons/07-unnamed.jpg';
const FALLBACK = 'fallback:';

check('nothing resolved yet → fallback', urlForPath(null, A, FALLBACK) === FALLBACK);
check('resolved for this card → its picture', urlForPath({ path: A, url: 'blob:a' }, A, FALLBACK) === 'blob:a');
check('slot handed a different card → never the old picture',
  urlForPath({ path: A, url: 'blob:a' }, B, FALLBACK) === FALLBACK);
check('new card resolved → the new picture', urlForPath({ path: B, url: 'blob:b' }, B, FALLBACK) === 'blob:b');

if (!ok) process.exit(1);
console.log('all card-art checks passed');
