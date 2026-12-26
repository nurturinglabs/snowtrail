import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const publicDirectory = new URL('../public/', import.meta.url);
const files = (await readdir(publicDirectory))
  .filter((file) => file.endsWith('.js'))
  .map((file) => new URL(file, publicDirectory).pathname);

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout);
    process.exit(result.status ?? 1);
  }
}

process.stdout.write(`JavaScript syntax is valid in ${files.length} browser files.\n`);
