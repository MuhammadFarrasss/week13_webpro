import { normalizePriority, parseAiPriority } from './ai.utils';

// Uji Soal 3
console.log(normalizePriority('high'));
console.log(normalizePriority(' High '));
console.log(normalizePriority('URGENT!!!'));
console.log(normalizePriority(null));
console.log(normalizePriority(5));

// Uji Soal 5
const wrap = (content: string) => ({ choices: [{ message: { content } }] });
console.log(parseAiPriority(wrap('{"priority":"high","reason":"Deadline besok."}')));
console.log(parseAiPriority(wrap('{"priority":"URGENT","reason":"   Penting   "}')));
console.log(parseAiPriority(wrap('{"priority":"low"}')));

for (const bad of [wrap('Ini bukan JSON'), {}]) {
  try {
    parseAiPriority(bad);
  } catch (e) {
    console.log('ERROR:', (e as Error).message);
  }
}