// Sirve el manual de usuario (carpeta server/manual) en /manual/. Solo archivos de esa carpeta, sin subir de nivel.
const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  pdf: 'application/pdf',
};

export type ManualRoute = { redirect: string } | { file: string; type: string } | null;

/** Decide qué archivo del manual corresponde a una ruta. null = no existe. */
export function manualRoute(pathname: string): ManualRoute {
  if (pathname === '/' || pathname === '/manual') return { redirect: '/manual/' };
  if (!pathname.startsWith('/manual/')) return null;
  let rel: string;
  try {
    rel = decodeURIComponent(pathname.slice('/manual/'.length)) || 'index.html';
  } catch {
    return null;
  }
  if (!/^[\w-]+(\/[\w-]+)*\.[a-z]+$/.test(rel)) return null;
  const type = TYPES[rel.split('.').pop()!];
  return type ? { file: rel, type } : null;
}

export async function serveManual(pathname: string, read: (url: URL) => Promise<Uint8Array<ArrayBuffer>>): Promise<Response> {
  const route = manualRoute(pathname);
  if (!route) return new Response('Not found', { status: 404 });
  if ('redirect' in route) return new Response(null, { status: 302, headers: { Location: route.redirect } });
  try {
    const body = await read(new URL(`./manual/${route.file}`, import.meta.url));
    return new Response(body, { headers: { 'Content-Type': route.type, 'Cache-Control': 'public, max-age=3600' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
