#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const EXPECTED = Object.freeze({
  schema: 'erdos-lean-solution-history.v1',
  repositoryUrl: 'https://github.com/teorth/erdosproblems',
  repositoryCommit: '5b5a9d2e7a22f04d66590a1a666d89fa15043d7c',
  csvBlob: 'd022adc0a9d7202e0b27f8748a130b65f7191f12',
  csvSha256: 'sha256:f42a66a728d981773c471197c4c4ce3c04ad6e01cd66adb44045143137633226',
  csvSizeBytes: 217681,
  finalDatePrefix: '2026-11-29',
  finalTotal: 435,
  finalRowCommit: '618898d8949f8a52b5a768cdb47e2966fa0319e2',
});

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key.startsWith('--')) throw new Error(`Unexpected argument: ${key}`);
    const value = argv[++i];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for ${key}`);
    args[key.slice(2)] = path.resolve(value);
  }
  for (const key of ['lock', 'snapshot', 'output-dir']) {
    if (!args[key]) throw new Error(`Missing --${key}`);
  }
  return args;
}

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function assertObject(value, label) {
  invariant(value && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
}

const args = parseArgs(process.argv.slice(2));
const [lockText, snapshot] = await Promise.all([
  readFile(args.lock, 'utf8'),
  readFile(args.snapshot),
]);
const lock = JSON.parse(lockText);

assertObject(lock, 'Lock');
invariant(lock.schema === EXPECTED.schema, 'Unexpected lock schema');
assertObject(lock.source, 'source');
invariant(lock.source.repository_url === EXPECTED.repositoryUrl, 'Unexpected source repository');
invariant(lock.source.repository_commit === EXPECTED.repositoryCommit, 'Unexpected pinned repository commit');
invariant(lock.source.statistics_history_git_blob === EXPECTED.csvBlob, 'Unexpected statistics-history git blob');
invariant(lock.source.statistics_history_sha256 === EXPECTED.csvSha256, 'Unexpected statistics-history SHA-256');
invariant(lock.source.statistics_history_size_bytes === EXPECTED.csvSizeBytes, 'Unexpected statistics-history byte size');
invariant(
  lock.source.statistics_history_url.includes(`/${EXPECTED.repositoryCommit}/data/statistics_history.csv`),
  'Statistics-history URL is not pinned to the expected repository commit',
);
invariant(snapshot.byteLength === EXPECTED.csvSizeBytes, 'Downloaded statistics-history byte size changed');
const snapshotSha256 = createHash('sha256').update(snapshot).digest('hex');
invariant(`sha256:${snapshotSha256}` === EXPECTED.csvSha256, 'Downloaded statistics-history SHA-256 changed');

const sourceLines = snapshot.toString('utf8').trim().split(/\r?\n/);
const sourceHeader = sourceLines[0].split(',');
const sourceIndex = Object.fromEntries(sourceHeader.map((name, index) => [name, index]));
for (const column of ['commit', 'date', 'lean_solved']) {
  invariant(Number.isInteger(sourceIndex[column]), `Downloaded statistics history is missing ${column}`);
}
const sourceRows = sourceLines.slice(1).map(line => line.split(','));
const sourceRowsByCommit = new Map(sourceRows.map(row => [row[sourceIndex.commit], row]));
const finalCutoff = Date.parse('2026-11-29T23:59:59.999Z');
const expectedLastRowByMonth = new Map();
for (const row of sourceRows) {
  const timestamp = Date.parse(row[sourceIndex.date]);
  if (!Number.isFinite(timestamp) || timestamp > finalCutoff) continue;
  const month = row[sourceIndex.date].slice(0, 7);
  const current = expectedLastRowByMonth.get(month);
  if (!current || timestamp > current.timestamp) expectedLastRowByMonth.set(month, { row, timestamp });
}

assertObject(lock.metric, 'metric');
invariant(lock.metric.field === 'lean_solved', 'Unexpected metric field');
invariant(typeof lock.metric.screen_label === 'string' && lock.metric.screen_label.length > 0,
  'Metric screen label is missing');
assertObject(lock.scope, 'scope');
invariant(lock.scope.repository_record_dates_not_solution_dates === true,
  'Scope must state that repository-record dates are not solution dates');
invariant(lock.scope.independent_corpus_not_benchmark === true,
  'Scope must state that this independent corpus is not a benchmark');
invariant(typeof lock.scope.boundary === 'string' && lock.scope.boundary.length > 0,
  'Scope boundary is missing');
invariant(typeof lock.scope.comparison_note === 'string' && lock.scope.comparison_note.length > 0,
  'Scope comparison note is missing');
invariant(Array.isArray(lock.scope.not_claimed) && lock.scope.not_claimed.length >= 3,
  'Scope not-claimed list is incomplete');

invariant(Array.isArray(lock.samples), 'Lock has no samples array');
invariant(lock.samples.length === 16, 'Expected one sample for every month from 2025-08 through 2026-11');

const expectedMonths = [];
for (let year = 2025, month = 8; year < 2026 || month <= 11;) {
  expectedMonths.push(`${year}-${String(month).padStart(2, '0')}`);
  month += 1;
  if (month === 13) {
    year += 1;
    month = 1;
  }
}

let previousTimestamp = Number.NEGATIVE_INFINITY;
let previousTotal = Number.NEGATIVE_INFINITY;
for (const [index, sample] of lock.samples.entries()) {
  assertObject(sample, `samples[${index}]`);
  invariant(typeof sample.date === 'string', `samples[${index}].date must be a string`);
  const timestamp = Date.parse(sample.date);
  invariant(Number.isFinite(timestamp), `samples[${index}].date is not a valid ISO timestamp`);
  invariant(sample.date.slice(0, 7) === expectedMonths[index],
    `samples[${index}] is not the expected ${expectedMonths[index]} sample`);
  invariant(timestamp > previousTimestamp, `samples[${index}].date is not strictly increasing`);
  invariant(Number.isInteger(sample.lean_solved) && sample.lean_solved >= 0,
    `samples[${index}].lean_solved must be a non-negative integer`);
  invariant(sample.lean_solved >= previousTotal,
    `samples[${index}].lean_solved is not monotonic`);
  invariant(/^[0-9a-f]{40}$/.test(sample.row_commit),
    `samples[${index}].row_commit is not a full Git commit`);
  const sourceRow = sourceRowsByCommit.get(sample.row_commit);
  invariant(sourceRow, `samples[${index}] is absent from the downloaded statistics history`);
  invariant(Date.parse(sourceRow[sourceIndex.date]) === timestamp,
    `samples[${index}] date does not match the downloaded statistics history`);
  invariant(Number(sourceRow[sourceIndex.lean_solved]) === sample.lean_solved,
    `samples[${index}] total does not match the downloaded statistics history`);
  invariant(expectedLastRowByMonth.get(expectedMonths[index])?.row[sourceIndex.commit] === sample.row_commit,
    `samples[${index}] is not the last source record for its month at the shared cutoff`);
  previousTimestamp = timestamp;
  previousTotal = sample.lean_solved;
}

const first = lock.samples[0];
const final = lock.samples.at(-1);
invariant(first.lean_solved === 0, 'Expected the locked series to begin at zero');
invariant(final.date.startsWith(EXPECTED.finalDatePrefix), 'Unexpected final sample date');
invariant(final.lean_solved === EXPECTED.finalTotal, 'Unexpected final Lean-solved total');
invariant(final.row_commit === EXPECTED.finalRowCommit, 'Unexpected final sample row commit');

const summary = {
  schema: 'erdos-reference-audit.v1',
  audited_at_utc: new Date().toISOString(),
  source: {
    repository_url: lock.source.repository_url,
    repository_commit: lock.source.repository_commit,
    statistics_history_git_blob: lock.source.statistics_history_git_blob,
    statistics_history_sha256: lock.source.statistics_history_sha256,
    statistics_history_size_bytes: lock.source.statistics_history_size_bytes,
    downloaded_rows: sourceRows.length,
    locked_rows_verified: lock.samples.length,
  },
  metric: lock.metric,
  scope: lock.scope,
  series: {
    samples: lock.samples.length,
    first_date: first.date,
    first_total: first.lean_solved,
    final_date: final.date,
    final_total: final.lean_solved,
    recorded_increase: final.lean_solved - first.lean_solved,
    final_row_commit: final.row_commit,
  },
};

const csvRows = [
  ['date', 'lean_solved', 'row_commit'],
  ...lock.samples.map(sample => [sample.date, sample.lean_solved, sample.row_commit]),
];
const summaryPath = path.join(args['output-dir'], 'erdos-reference-audit-summary.json');
const recordsPath = path.join(args['output-dir'], 'erdos-reference-series.csv');

await mkdir(args['output-dir'], { recursive: true });
await Promise.all([
  writeFile(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8'),
  writeFile(recordsPath, `${csvRows.map(row => row.map(csvCell).join(',')).join('\n')}\n`, 'utf8'),
]);

console.log(`Audited ${lock.samples.length} monthly repository records.`);
console.log(`Lean-formalized solution entries: ${first.lean_solved} -> ${final.lean_solved}.`);
console.log(`Wrote ${summaryPath}`);
console.log(`Wrote ${recordsPath}`);
