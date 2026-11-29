
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const cdn = require('../');

test('exports upload function', () => {
  assert.equal(typeof cdn.upload, 'function');
});

test('exports uploadBuffer function', () => {
  assert.equal(typeof cdn.uploadBuffer, 'function');
});

test('exports WilzCDN class', () => {
  assert.equal(typeof cdn.WilzCDN, 'function');
});

test('default maximum size is 100 MB', () => {
  assert.equal(cdn.MAX_FILE_SIZE, 100 * 1024 * 1024);
});

test('custom endpoint configuration works', () => {
  const client = new cdn.WilzCDN({
    endpoint: 'https://example.com/upload'
  });

  assert.equal(client.endpoint, 'https://example.com/upload');
});

test('rejects invalid maxSize', () => {
  assert.throws(
    () => new cdn.WilzCDN({ maxSize: 0 }),
    /maxSize/
  );
});

test('rejects empty buffer', async () => {
  await assert.rejects(
    cdn.uploadBuffer(Buffer.alloc(0)),
    /empty buffer/
  );
});
