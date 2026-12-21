import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { resetState } from '../assignment04/js/core.mjs';
const [output, dataDir] = process.argv.slice(2);
if (!output || output === '.' || output === '/' || output === '..') throw new Error('Supply a separate output directory');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp('index.html', join(output, 'index.html'));
for (const name of ['assignment01', 'assignment02', 'assignment03', 'assignment04', 'assignment05']) await cp(name, join(output, name), { recursive: true });
let ledger = resetState();
if (dataDir) { try { ledger = JSON.parse(await readFile(join(dataDir, 'ledger.json'), 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; } }
await mkdir(join(output, 'assignment04/data'), { recursive: true });
await writeFile(join(output, 'assignment04/data/ledger.json'), JSON.stringify(ledger));
await writeFile(join(output, 'assignment04/data/build.json'), JSON.stringify({ commit: process.env.GITHUB_SHA || null, data_commit: process.env.BOARD_DATA_SHA || null, repository: process.env.GITHUB_REPOSITORY || 'Jisu0917/SKT-ALEPH_HW', built_at: new Date().toISOString() }));
console.log(`Built ${output}: ${ledger.daily_readings.length} daily rows`);
