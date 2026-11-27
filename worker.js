/**
 * Cloudflare Worker entrypoint for startupindia.law
 * Handles API routes (/api/submit) and serves static assets from /dist
 */
import { onRequestPost, onRequestOptions } from './functions/api/submit.js';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://assets.calendly.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://assets.calendly.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https://img.youtube.com https://i.ytimg.com",
    "frame-src https://calendly.com https://www.youtube.com https://www.youtube-nocookie.com",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ')
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle /api/submit endpoint
    if (url.pathname === '/api/submit') {
      if (request.method === 'OPTIONS') {
        return withSecurityHeaders(await onRequestOptions({ request, env }));
      }
      if (request.method === 'POST') {
        return withSecurityHeaders(await onRequestPost({ request, env }));
      }
      return withSecurityHeaders(new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' },
      }));
    }

    // Serve static assets from the assets binding (dist directory)
    if (env.ASSETS) {
      return withSecurityHeaders(await env.ASSETS.fetch(request));
    }

    return withSecurityHeaders(new Response('Not found', { status: 404 }));
  },
};
