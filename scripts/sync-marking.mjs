// Copies the marking rules and the structured question bank into functions/shared, so the server marks against
// exactly the scheme the app shows and never trusts a scheme sent by the app. Run before deploying functions
// (npm run sync in functions/); the test suite checks the copy is current.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const out = new URL('functions/shared/', root);
mkdirSync(out, { recursive: true });
for (const f of ['structured.js', 'aiMarking.js']) copyFileSync(new URL(`src/exam/${f}`, root), new URL(f, out));

const { STRUCTURED_BANK } = await import(new URL('src/exam/bank.js', root));
writeFileSync(new URL('questions.json', out), `${JSON.stringify(STRUCTURED_BANK, null, 1)}\n`);
console.log(`synced ${Object.keys(STRUCTURED_BANK).length} structured questions`);
