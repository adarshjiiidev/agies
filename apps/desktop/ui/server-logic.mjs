import path from 'node:path';

export const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pcm': 'application/octet-stream',
};

export const SHOWCASE_VIEWS = [
  {
    id: 'panel',
    label: 'Control Panel',
    path: '/showcase/panel/index.html',
    description: 'Home, Memory, Abilities, Model, Appearance, Speaking, Listening, Shortcuts, and Second Brain settings',
  },
  {
    id: 'onboarding',
    label: 'Setup Guide',
    path: '/showcase/onboarding/index.html',
    description: 'Interactive onboarding flow with animated dither-matrix Sidekick',
  },
  {
    id: 'desktop',
    label: 'Desktop Overlay',
    path: '/showcase/desktop.html',
    description: 'Jarvis roaming the desktop canvas — click to boop, drag to fling',
  },
  {
    id: 'slides',
    label: 'DevFest Slides',
    path: '/slides/index.html',
    description: 'Gemini Live Voice Agents presentation deck',
  },
];

/**
 * Resolves a URL pathname safely inside rootDir.
 * Returns null if the resolved path escapes rootDir or targets hidden dotfiles.
 */
export function resolveStaticPath(rootDir, urlPathname) {
  const decoded = decodeURIComponent((urlPathname || '/').split('?')[0]);
  const normalized = decoded === '/' ? '/index.html' : decoded.endsWith('/') ? `${decoded}index.html` : decoded;
  const segments = normalized.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.') || seg === '..')) {
    return null;
  }
  const absRoot = path.resolve(rootDir);
  const resolved = path.resolve(absRoot, '.' + normalized);
  if (resolved !== absRoot && !resolved.startsWith(absRoot + path.sep)) {
    return null;
  }
  return resolved;
}

export function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}
