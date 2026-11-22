import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateBoundary, boundaryAppearsIn } from '../src/index.js';

test('generateBoundary returns a 64-character hex string', () => {
  const boundary = generateBoundary('hello');
  assert.equal(boundary.length, 64);
  assert.match(boundary, /^[0-9a-f]{64}$/);
});

test('generateBoundary produces a boundary not present in the payload', () => {
  const payload = 'some content that might contain a boundary';
  const boundary = generateBoundary(payload);
  assert.equal(boundaryAppearsIn(boundary, payload), false);
});

test('generateBoundary works with Buffer payload', () => {
  const payload = Buffer.from([0x00, 0xff, 0x10]);
  const boundary = generateBoundary(payload);
  assert.equal(boundaryAppearsIn(boundary, payload), false);
});

test('generateBoundary works with Uint8Array payload', () => {
  const payload = new Uint8Array([1, 2, 3]);
  const boundary = generateBoundary(payload);
  assert.equal(boundaryAppearsIn(boundary, payload), false);
});

test('generateBoundary throws TypeError for invalid payload type', () => {
  assert.throws(() => generateBoundary(123), TypeError);
  assert.throws(() => generateBoundary(null), TypeError);
  assert.throws(() => generateBoundary(undefined), TypeError);
  assert.throws(() => generateBoundary({}), TypeError);
});

test('boundaryAppearsIn detects a boundary in a string payload', () => {
  assert.equal(boundaryAppearsIn('abc', 'xxabcxx'), true);
  assert.equal(boundaryAppearsIn('abc', 'xxabxx'), false);
});

test('boundaryAppearsIn detects a boundary in a Buffer payload', () => {
  const buf = Buffer.from('hello world');
  assert.equal(boundaryAppearsIn('world', buf), true);
  assert.equal(boundaryAppearsIn('world!', buf), false);
});

test('boundaryAppearsIn detects a boundary in a Uint8Array payload', () => {
  const arr = new Uint8Array([0x61, 0x62, 0x63]); // 'abc'
  assert.equal(boundaryAppearsIn('abc', arr), true);
  assert.equal(boundaryAppearsIn('abd', arr), false);
});

test('boundaryAppearsIn throws TypeError for invalid boundary type', () => {
  assert.throws(() => boundaryAppearsIn(123, 'payload'), TypeError);
  assert.throws(() => boundaryAppearsIn(null, 'payload'), TypeError);
  assert.throws(() => boundaryAppearsIn(undefined, 'payload'), TypeError);
});

test('boundaryAppearsIn throws TypeError for invalid payload type', () => {
  assert.throws(() => boundaryAppearsIn('abc', 123), TypeError);
  assert.throws(() => boundaryAppearsIn('abc', null), TypeError);
  assert.throws(() => boundaryAppearsIn('abc', undefined), TypeError);
});

test('generateBoundary avoids collision when payload already contains a candidate', () => {
  // This test is not deterministic in the sense that it cannot force a collision,
  // but it verifies that the function returns a boundary not in the payload
  // even when the payload is crafted to contain many possible boundaries.
  // Since the boundary is random, we simply check the invariant holds.
  const payload = Buffer.from('a'.repeat(1000));
  const boundary = generateBoundary(payload);
  assert.equal(boundaryAppearsIn(boundary, payload), false);
});

test('generateBoundary handles empty payload', () => {
  const boundary = generateBoundary('');
  assert.equal(boundary.length, 64);
  assert.equal(boundaryAppearsIn(boundary, ''), false);
});
