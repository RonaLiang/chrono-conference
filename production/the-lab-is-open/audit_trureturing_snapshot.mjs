#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith('--')) throw new Error(`Unexpected argument: ${key}`);
    args[key.slice(2)] = argv[++i];
  }
  for (const key of ['snapshot', 'lock', 'summary', 'records']) {
    if (!args[key]) throw new Error(`Missing --${key}`);
    args[key] = path.resolve(args[key]);
  }
  return args;
}

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

const args = parseArgs(process.argv.slice(2));
const [compressed, lockText] = await Promise.all([
  readFile(args.snapshot),
  readFile(args.lock, 'utf8'),
]);
const lock = JSON.parse(lockText);
const digest = createHash('sha256').update(compressed).digest('hex');
invariant(`sha256:${digest}` === lock.source.snapshot_digest, 'Snapshot SHA-256 does not match the lock');

const snapshot = JSON.parse(gunzipSync(compressed).toString('utf8'));
invariant(snapshot.schema_version === 'pages-library-snapshot.v1', 'Unexpected snapshot schema');
invariant(snapshot.truth_release_digest === lock.source.truth_release_digest, 'Truth-release digest changed');
invariant(Array.isArray(snapshot.problems), 'Snapshot has no problems array');
invariant(snapshot.problems.length === lock.source.problem_records, 'Problem-record count changed');

const resolved = snapshot.problems.filter(problem =>
  problem.resolution?.kind === 'proved' || problem.resolution?.kind === 'refuted');
const resolvedProved = resolved.filter(problem => problem.resolution.kind === 'proved');
const resolvedRefuted = resolved.filter(problem => problem.resolution.kind === 'refuted');
invariant(resolved.length === lock.source.resolved_formal_results, 'Resolved-formal-result count changed');
invariant(resolvedProved.length === lock.source.resolved_formal_results_proved, 'All-results proved count changed');
invariant(resolvedRefuted.length === lock.source.resolved_formal_results_refuted, 'All-results refuted count changed');

const selected = snapshot.problems.filter(problem =>
  String(problem.sections?.Motivation ?? '').includes('open-problem-resolution'));
for (const problem of selected) {
  invariant(problem.slug, 'Selected record has no slug');
  invariant(problem.url, `${problem.slug}: selected record has no public URL`);
  invariant(
    problem.resolution?.kind === 'proved' || problem.resolution?.kind === 'refuted',
    `${problem.slug}: selected record has no proved/refuted resolution`,
  );
  invariant(
    problem.resolution?.kernel_verified?.freeze_status === 'frozen',
    `${problem.slug}: selected record is not Lean-frozen`,
  );
}
const slugs = new Set(selected.map(problem => problem.slug));
invariant(slugs.size === selected.length, 'Selected problem slugs are not unique');

const proved = selected.filter(problem => problem.resolution.kind === 'proved');
const refuted = selected.filter(problem => problem.resolution.kind === 'refuted');
invariant(selected.length === lock.current.total, 'Selected headline total changed');
invariant(proved.length === lock.current.proved, 'Selected proved total changed');
invariant(refuted.length === lock.current.refuted, 'Selected refuted total changed');

const summary = {
  schema: 'trureturing-opening-audit.v1',
  audited_at_utc: new Date().toISOString(),
  snapshot_sha256: `sha256:${digest}`,
  truth_release_digest: snapshot.truth_release_digest,
  source_commit: lock.source.source_commit,
  whole_snapshot: {
    problem_records: snapshot.problems.length,
    resolved_formal_results: resolved.length,
    proved: resolvedProved.length,
    refuted: resolvedRefuted.length,
  },
  opening_selection: {
    label: lock.selection.screen_label,
    total: selected.length,
    proved: proved.length,
    refuted: refuted.length,
    unique_slugs: slugs.size,
    public_urls: selected.filter(problem => Boolean(problem.url)).length,
    lean_frozen: selected.filter(problem =>
      problem.resolution?.kernel_verified?.freeze_status === 'frozen').length,
  },
  rules: lock.selection.rules,
  boundary: lock.selection.boundary,
  not_claimed: lock.selection.not_claimed,
};

const columns = ['slug', 'title', 'kind', 'url', 'declaration_gid', 'source_path'];
const rows = selected
  .toSorted((a, b) => a.slug.localeCompare(b.slug))
  .map(problem => [
    problem.slug,
    problem.title,
    problem.resolution.kind,
    problem.url,
    problem.resolution.declaration_gid,
    problem.resolution.source_path,
  ]);

await Promise.all([
  mkdir(path.dirname(args.summary), { recursive: true }),
  mkdir(path.dirname(args.records), { recursive: true }),
]);
await Promise.all([
  writeFile(args.summary, `${JSON.stringify(summary, null, 2)}\n`, 'utf8'),
  writeFile(args.records, `${[columns, ...rows].map(row => row.map(csvCell).join(',')).join('\n')}\n`, 'utf8'),
]);

console.log(`Audited ${snapshot.problems.length} records: ${resolved.length} resolved formal results.`);
console.log(`Opening set: ${selected.length} = ${proved.length} proved + ${refuted.length} refuted.`);
