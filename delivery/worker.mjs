// The whole "backend" of the library today.
//
// Cloudflare stores the built site and answers every request for a file that
// exists without running this code at all. This rule only runs for an address
// that is not a stored file, and does two things GitHub Pages did for us:
//   1. a folder address ("/listen/") answers with that folder's index.html;
//   2. a folder address without its slash ("/listen") moves to "/listen/".
// Files are served exactly as stored (wrangler.jsonc: html_handling "none"), so
// "page.html" is never redirected to "page". That matters: the offline worker
// stores each page under its exact address, and a redirected copy cannot be
// opened without a network. delivery/smoke.mjs proves this on every build.
//
// Future server-side needs (a private key for YouTube search, the daily
// Hukamnama check, sync between a family's devices) belong here, under /api/.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname.endsWith('/')) {
        const index = new URL(url);
        index.pathname += 'index.html';
        const found = await env.ASSETS.fetch(new Request(index, request));
        if (found.status !== 404) return found;
      } else {
        const probe = new URL(url);
        probe.pathname += '/index.html';
        probe.search = '';
        const folder = await env.ASSETS.fetch(new Request(probe, {method: 'HEAD'}));
        if (folder.ok) {
          url.pathname += '/';
          return Response.redirect(url.toString(), 301);
        }
      }
    }
    return new Response('This page is not in the library.\n', {
      status: 404,
      headers: {'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex'}
    });
  }
};
