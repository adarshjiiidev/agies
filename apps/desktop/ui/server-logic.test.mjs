import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveStaticPath, getMimeType, SHOWCASE_VIEWS } from './server-logic.mjs';

test('resolveStaticPath maps root and directory paths to index.html', () => {
  const root = '/app/applet';
  assert.equal(resolveStaticPath(root, '/'), path.join(root, 'index.html'));
  assert.equal(resolveStaticPath(root, '/showcase/panel/'), path.join(root, 'showcase/panel/index.html'));
  assert.equal(resolveStaticPath(root, '/showcase/onboarding/index.html?step=2'), path.join(root, 'showcase/onboarding/index.html'));
});

test('resolveStaticPath blocks directory traversal and hidden files', () => {
  const root = '/app/applet';
  assert.equal(resolveStaticPath(root, '/../etc/passwd'), null);
  assert.equal(resolveStaticPath(root, '/.git/config'), null);
  assert.equal(resolveStaticPath(root, '/.env'), null);
});

test('getMimeType returns expected content types for assets', () => {
  assert.equal(getMimeType('/showcase/panel/index.html'), 'text/html; charset=utf-8');
  assert.equal(getMimeType('/showcase/onboarding/fonts/doto.woff2'), 'font/woff2');
  assert.equal(getMimeType('/showcase/jarvis/core.js'), 'application/javascript; charset=utf-8');
  assert.equal(getMimeType('/slides/assets/logo-gemini.svg'), 'image/svg+xml');
});

test('SHOWCASE_VIEWS defines all four core Jarvis views', () => {
  assert.equal(SHOWCASE_VIEWS.length, 4);
  assert.deepEqual(
    SHOWCASE_VIEWS.map((v) => v.id),
    ['panel', 'onboarding', 'desktop', 'slides']
  );
});
