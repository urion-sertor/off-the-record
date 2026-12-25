import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const HEADERS_PATH = resolve(process.cwd(), 'public/_headers');

function parseGlobalHeaders(raw: string): Record<string, string> {
  const lines = raw.split(/\r?\n/);
  const result: Record<string, string> = {};
  let inGlobalBlock = false;

  for (const line of lines) {
    if (line.trim() === '/*') {
      inGlobalBlock = true;
      continue;
    }
    if (inGlobalBlock) {
      if (line.trim().length > 0 && !line.startsWith(' ') && !line.startsWith('\t')) {
        break;
      }
      const match = line.match(/^\s+([A-Za-z0-9-]+):\s*(.+)$/);
      if (match?.[1] && match[2]) {
        result[match[1].toLowerCase()] = match[2].trim();
      }
    }
  }
  return result;
}

describe('Cloudflare Pages public/_headers security contract', () => {
  const rawHeaders = readFileSync(HEADERS_PATH, 'utf8');
  const headers = parseGlobalHeaders(rawHeaders);

  it('defines strict baseline security headers on /*', () => {
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['content-security-policy']).toBeTruthy();
  });

  it('locks down scripts, objects, framing, and restricts connect-src to BYOK allowlist + localhost', () => {
    const csp = headers['content-security-policy'] ?? '';

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe-eval');

    // Required for html-to-image PNG export with embedded WOFF2 fonts
    expect(csp).toContain("font-src 'self' data:");
    expect(csp).toContain("img-src 'self' data: blob:");

    // Supported BYOK endpoints + local Ollama
    const connectDirective =
      csp
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith('connect-src ')) ?? '';

    const tokens = connectDirective.split(/\s+/);
    expect(tokens).toContain("'self'");
    expect(tokens).toContain('https://generativelanguage.googleapis.com');
    expect(tokens).toContain('https://api.openai.com');
    expect(tokens).toContain('https://api.anthropic.com');
    expect(tokens).toContain('https://openrouter.ai');
    expect(tokens).toContain('http://localhost:*');
    expect(tokens).toContain('http://127.0.0.1:*');
    expect(tokens).toContain('http://[::1]:*');
    expect(tokens).not.toContain('https:');
    expect(tokens).not.toContain('http:');
    expect(tokens).not.toContain('*');
  });
});
