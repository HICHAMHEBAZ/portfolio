// Cloudflare Pages sends whole files only. iPhones and Safari need videos in parts
// ("range requests"), and so does jumping to a shot or a layer. This adds that.
// Limited to assets/video/* by _routes.json; everything else stays plain static.
const CACHE = 'public, max-age=604800';

export async function onRequest({ request, env }) {
  const plain = new Request(request.url, { method: 'GET' }); // no Range or If-* headers: always the full file
  const file = await env.ASSETS.fetch(plain);
  const type = file.headers.get('Content-Type') || '';
  if (!file.ok || !type.startsWith('video/')) return new Response('Not found', { status: 404 });

  const headers = new Headers({ 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': CACHE });
  const etag = file.headers.get('ETag');
  if (etag) headers.set('ETag', etag);

  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  const ifRange = request.headers.get('If-Range');
  const wanted = range && (range[1] || range[2]) && (!ifRange || ifRange === etag);
  if (!wanted) {
    const size = file.headers.get('Content-Length');
    if (size) headers.set('Content-Length', size);
    return new Response(request.method === 'HEAD' ? null : file.body, { headers });
  }

  const bytes = await file.arrayBuffer(); // the largest file is about 11 MB
  const size = bytes.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  const part = new Uint8Array(bytes, start, end - start + 1);
  return new Response(request.method === 'HEAD' ? null : part, { status: 206, headers });
}
