// Copyright (c) Martin Costello, 2017. All rights reserved.
// Licensed under the MIT. See the LICENSE file in the project root for full license information.

'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const folders = require('./cloudfront-folders');
const headers = require('./cloudfront-headers');

test('rewrites extensionless requests and preserves file paths', async () => {
  for (const [uri, expected] of [
    ['/', '/index.html'],
    ['/posts', '/posts/index.html'],
    ['/posts/', '/posts/index.html'],
    ['/posts/image.png', '/posts/image.png'],
  ]) {
    const request = { uri, headers: {} };
    const event = { Records: [{ cf: { request } }] };

    assert.strictEqual(await folders.handler(event), request);
    assert.equal(request.uri, expected);
  }
});

test('returns the response with security headers and preserves existing headers', async () => {
  const response = {
    status: '200',
    headers: { server: [{ key: 'Server', value: 'example' }] },
  };
  const event = { Records: [{ cf: { response } }] };

  assert.strictEqual(await headers.handler(event), response);
  assert.deepEqual(response.headers.server, [{ key: 'Server', value: 'example' }]);
  assert.deepEqual(response.headers['X-Frame-Options'], [{ key: 'X-Frame-Options', value: 'DENY' }]);
  assert.equal(response.status, '200');
});
